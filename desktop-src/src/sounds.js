// Sound effects. The clips are Kenney's CC0 packs (see sounds/CREDITS.md), built into the bundle as
// base64 and decoded with Web Audio, so nothing is fetched. A sound only ever follows a click or key.

import bell from './sounds/bell.ogg'
import bet from './sounds/bet.ogg'
import click from './sounds/click.ogg'
import coins from './sounds/coins.ogg'
import count from './sounds/count.ogg'
import deposit from './sounds/deposit.ogg'
import lever from './sounds/lever.ogg'
import lose from './sounds/lose.ogg'
import nope from './sounds/nope.ogg'
import notch from './sounds/notch.ogg'
import pair from './sounds/pair.ogg'
import release from './sounds/release.ogg'
import stop1 from './sounds/stop1.ogg'
import stop2 from './sounds/stop2.ogg'
import stop3 from './sounds/stop3.ogg'
import tick from './sounds/tick.ogg'
import withdraw from './sounds/withdraw.ogg'

const CLIPS = { bell, bet, click, coins, count, deposit, lever, lose, nope, notch, pair, release, stop1, stop2, stop3, tick, withdraw }
// The packs are mastered hot, and this sits beside someone's work.
const MASTER = 0.3
// Everything plays slow and low, like a worn-out cabinet.
const TUNE = 0.78

export function createSounds({ muted = false } = {}) {
  let context = null
  let master = null
  let off = muted
  const buffers = new Map()

  const open = () => {
    if (context) return context
    const Audio = window.AudioContext ?? window.webkitAudioContext
    if (!Audio) return null
    try {
      context = new Audio()
      master = context.createGain()
      master.gain.value = MASTER
      master.connect(context.destination)
    } catch {
      context = null
    }
    return context
  }

  const load = name => {
    if (!buffers.has(name)) {
      const text = atob(CLIPS[name])
      const bytes = new Uint8Array(text.length)
      for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i)
      buffers.set(
        name,
        context.decodeAudioData(bytes.buffer).catch(() => null)
      )
    }
    return buffers.get(name)
  }

  return {
    get muted() {
      return off
    },
    setMuted(value) {
      off = !!value
    },
    /** Decodes every clip ahead of time, so the first tick is not late. Call from a click. */
    warm() {
      if (off || !open()) return
      for (const name of Object.keys(CLIPS)) void load(name)
    },
    /** Plays a clip. `delay` is in milliseconds, `rate` is playback speed. */
    play(name, { delay = 0, rate = 1, volume = 1 } = {}) {
      if (off || !CLIPS[name] || !open()) return
      if (context.state === 'suspended') void context.resume().catch(() => {})
      const at = context.currentTime + delay / 1000
      void load(name).then(buffer => {
        if (!buffer || !context || off) return
        const source = context.createBufferSource()
        const gain = context.createGain()
        source.buffer = buffer
        source.playbackRate.value = rate * TUNE
        gain.gain.value = volume
        source.connect(gain).connect(master)
        source.start(Math.max(at, context.currentTime))
      })
    },
    dispose() {
      void context?.close().catch(() => {})
      context = null
      buffers.clear()
    }
  }
}
