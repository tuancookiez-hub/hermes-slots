import { useSyncExternalStore } from 'react'
import * as sdk from '@hermes/plugin-sdk'

import { GLYPH } from './art.js'
import { act, createGame, describe, restoreGame, summarize } from './engine.js'
import { createOverlay } from './overlay.js'
import { createSounds } from './sounds.js'

const ID = 'hermes-slots'
const REFRESH_MS = 30_000
const KEYBINDS_AREA = sdk.KEYBINDS_AREA ?? 'keybinds'
const PALETTE_AREA = sdk.PALETTE_AREA ?? 'palette'

/** Peer, secondary, HUD and browser windows share this storage, so only the main window has a machine. */
function isMainWindow() {
  const query = new URLSearchParams(window.location.search)
  return !query.get('win') && query.get('peer') !== '1' && query.get('watch') !== '1'
}

function createStore(initial) {
  let value = initial
  const listeners = new Set()
  return {
    get: () => value,
    set(change) {
      value = { ...value, ...change }
      for (const listener of listeners) listener()
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    }
  }
}

function Chip({ store, onToggle }) {
  const { hidden, view } = useSyncExternalStore(store.subscribe, store.get)
  const label = `Slot machine: ${summarize(view)}`
  return (
    <button
      aria-label={`${label}. ${hidden ? 'Show' : 'Hide'} the machine`}
      data-hermes-slots="chip"
      onClick={onToggle}
      style={{ alignItems: 'center', background: 'none', border: 0, color: 'inherit', cursor: 'pointer', display: 'inline-flex', font: 'inherit', gap: 4, padding: 0 }}
      title={`${label}. Click to ${hidden ? 'show' : 'hide'}.`}
      type="button"
    >
      <svg aria-hidden="true" fill="none" height="13" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.3" viewBox="0 0 16 16" width="13">
        <path d={GLYPH} />
      </svg>
      <span style={{ fontVariantNumeric: 'tabular-nums' }}>{view.coins}</span>
      {view.interest > 0 && <span aria-hidden="true">+{view.interest}</span>}
    </button>
  )
}

/** Fifteen fair numbers from 0 up to 1, one for each cell of the screen. */
function rolls() {
  return Array.from(crypto.getRandomValues(new Uint32Array(15)), value => value / 2 ** 32)
}

export default {
  id: ID,
  name: 'Slot Pet',
  description: 'A little slot machine with a piggy bank. Play coins only.',
  register(ctx) {
    if (!isMainWindow()) return

    const start = Date.now()
    let game = restoreGame(ctx.storage.get('game', null), start) ?? createGame(start)
    ctx.storage.set('game', game)
    let ui = ctx.storage.get('ui', {})
    if (typeof ui !== 'object' || ui === null) ui = {}

    const saveUi = change => {
      ui = { ...ui, ...change }
      ctx.storage.set('ui', ui)
    }

    const store = createStore({ hidden: ui.hidden === true, view: describe(game, start) })
    const sounds = createSounds({ muted: ui.muted === true })
    let disposed = false
    let lastSignature = ''
    ctx.onDispose(() => {
      disposed = true
      sounds.dispose()
    })

    const refresh = () => {
      if (disposed) return
      const view = describe(game, Date.now())
      const signature = JSON.stringify(view)
      if (signature === lastSignature) return
      lastSignature = signature
      overlay.render(view)
      store.set({ view })
    }

    /** Runs one action and returns the rules' answer, with `view` as the game is afterwards. */
    const run = (action, options = {}) => {
      const now = Date.now()
      const result = act(game, action, now, action === 'spin' ? { rolls: rolls() } : options)
      if (result.done) {
        game = result.game
        ctx.storage.set('game', game)
      }
      const view = describe(game, now)
      refresh()
      return { ...result, view }
    }

    const overlay = createOverlay({
      ctx,
      position: ui.position,
      sounds,
      onAction: run,
      onMoved: position => saveUi({ position }),
      onMuted: muted => saveUi({ muted })
    })

    const setHidden = hidden => {
      saveUi({ hidden })
      overlay.setHidden(hidden)
      store.set({ hidden })
    }

    const show = () => {
      if (store.get().hidden) setHidden(false)
    }

    const view = () => store.get().view
    const commands = [
      {
        id: 'spin',
        label: 'pull the lever',
        detail: () => `bet ${view().bet}, ${view().coins} coins`,
        keys: ['mod+alt+l'],
        run: () => {
          show()
          overlay.spin()
        }
      },
      {
        id: 'bank',
        label: 'open the piggy bank',
        detail: () => `${view().savings} saved`,
        run: () => {
          show()
          overlay.toggleBank()
        }
      },
      {
        id: 'collect',
        label: 'collect interest',
        detail: () => (view().interest ? `${view().interest} ready` : 'none yet'),
        run: () => {
          show()
          overlay.say(overlay.bank('collect').message)
        }
      },
      {
        id: 'save',
        label: 'save all coins',
        detail: () => `${view().coins} coins`,
        run: () => {
          show()
          overlay.say(overlay.bank('deposit', { amount: 'all' }).message)
        }
      },
      {
        id: 'sound',
        label: 'turn sound on or off',
        detail: () => (ui.muted === true ? 'off' : 'on'),
        run: () => {
          show()
          overlay.say(overlay.toggleSound() ? 'Sound off.' : 'Sound on.')
        }
      }
    ]

    overlay.setHidden(store.get().hidden)
    refresh()

    ctx.registerMany([
      { area: sdk.STATUSBAR_AREAS.right, id: 'chip', render: () => <Chip onToggle={() => setHidden(!store.get().hidden)} store={store} /> },
      {
        area: PALETTE_AREA,
        id: 'palette-toggle',
        data: {
          id: `${ID}.toggle`,
          label: 'Slot Pet: show or hide the machine',
          detail: () => (store.get().hidden ? 'hidden' : 'shown'),
          detailVariant: 'state',
          keepOpen: true,
          keywords: ['slot', 'slots', 'machine', 'casino', 'hide', 'show'],
          run: () => setHidden(!store.get().hidden)
        }
      },
      ...commands.map(item => ({
        area: PALETTE_AREA,
        id: `palette-${item.id}`,
        data: { id: `${ID}.${item.id}`, action: `${ID}.${item.id}`, label: `Slot Pet: ${item.label}`, detail: item.detail, keywords: ['slot', 'slots', 'machine', 'piggy', 'coins', item.id], run: item.run }
      })),
      ...commands.map(item => ({
        area: KEYBINDS_AREA,
        id: `key-${item.id}`,
        data: { id: `${ID}.${item.id}`, category: 'view', defaults: item.keys ?? [], label: `Slot Pet: ${item.label}`, run: item.run }
      }))
    ])

    // Interest adds up while the app is open, so the piggy bank is looked at now and then.
    ctx.setInterval(refresh, REFRESH_MS)
    ctx.addEventListener(window, 'focus', refresh)
  }
}
