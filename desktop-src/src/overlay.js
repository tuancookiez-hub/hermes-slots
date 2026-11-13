// The slot machine on screen: a transparent fixed element above the app, placed the same way as the
// Hermes pet. Hermes has no plugin area for this, so this file owns its DOM and removes it on dispose.

import { BLACK, BLOOD, BONE, COIN, drawLever, drawMachine, drawSymbol, HOT, leverShape, MACHINE, NEON, NEON_DIM, PIG, SOOT, SPEAKER, YELLOW } from './art.js'
import { BETS, COLUMNS, INTEREST_HOURS, linePay, RATE_PER_HOUR, ROWS, SYMBOL_IDS, SYMBOLS } from './engine.js'

const WIDTH = 250
const HEIGHT = 268
const MACHINE_LEFT = WIDTH - MACHINE.width - 2
const MACHINE_TOP = 30
const TOP_LIMIT = 40
const BOTTOM_LIMIT = 12
const DEFAULT_POSITION = { right: 12, bottom: 92 }
const DRAG_START = 5
const MESSAGE_MS = 3200
const CELL = 22
// What the screen shows before the first pull.
const START_SCREEN = [
  ['cherry', 'seven', 'lemon'],
  ['bell', 'seven', 'clover'],
  ['diamond', 'seven', 'cherry'],
  ['clover', 'seven', 'bell'],
  ['lemon', 'seven', 'diamond']
]
const PULL_COMMIT = 0.62
const TRAVEL = MACHINE.knob.pulled - MACHINE.knob.rest

const FONT = "'Bahnschrift Condensed','Bahnschrift','DIN Condensed','Arial Narrow','Roboto Condensed',Impact,sans-serif"
const GLOW = 'rgba(255,106,26,.45)'

const CSS = `
.hs-box{position:fixed;width:${WIDTH}px;height:${HEIGHT}px;z-index:60;pointer-events:none;font-family:${FONT};font-stretch:condensed;color:${BONE};text-transform:uppercase;letter-spacing:.04em;user-select:none;-webkit-user-select:none}
.hs-box[hidden]{display:none}
.hs-box button{font-family:inherit;font-stretch:inherit;letter-spacing:inherit;text-transform:inherit;color:inherit}
.hs-box button:focus-visible{outline:2px solid ${YELLOW};outline-offset:2px}
.hs-machine{position:absolute;left:${MACHINE_LEFT}px;top:${MACHINE_TOP}px;width:${MACHINE.width}px;height:${MACHINE.height}px;filter:drop-shadow(0 3px 0 rgba(0,0,0,.45)) drop-shadow(0 0 9px rgba(255,90,20,.28));transform-origin:50% 100%}
.hs-machine>svg{position:absolute;left:0;top:0;display:block;overflow:visible}
.hs-cell svg{display:block}
.hs-machine.hs-thump{animation:hs-thump 220ms steps(3) 1}
.hs-machine.hs-no{animation:hs-no 320ms steps(4) 1}
.hs-machine.hs-party{animation:hs-party 480ms steps(4) 5}
.hs-body{position:absolute;left:4px;top:4px;width:136px;height:186px;padding:0;border:0;background:transparent;cursor:pointer;pointer-events:auto;touch-action:none}
.hs-pull{position:absolute;left:142px;top:40px;width:28px;height:128px;padding:0;border:0;background:transparent;cursor:grab;pointer-events:auto;touch-action:none}
.hs-pull:active{cursor:grabbing}
.hs-pot{position:absolute;left:30px;top:6px;width:84px;height:20px;color:${YELLOW};font-size:13px;font-weight:700;line-height:21px;letter-spacing:.08em;text-align:center;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-shadow:0 0 5px ${GLOW}}
.hs-reels{position:absolute;left:17px;top:66px;display:flex;gap:0}
.hs-reel{position:relative;width:22px;height:${CELL * ROWS}px;background:${BLACK};overflow:hidden;box-shadow:inset -1px 0 0 ${SOOT}}
.hs-reel::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.34) 0 1px,transparent 1px 2px);box-shadow:inset 0 6px 5px -3px #000,inset 0 -6px 5px -3px #000}
.hs-strip{position:absolute;left:0;top:0;width:22px;will-change:transform}
.hs-cell{display:flex;align-items:center;justify-content:center;width:22px;height:${CELL}px}
.hs-reel.hs-land .hs-strip{animation:hs-land 200ms steps(3) 1}
.hs-cell.hs-hit{animation:hs-hit 360ms steps(1) 5}
.hs-eye-open{transform-box:fill-box;transform-origin:50% 50%;animation:hs-blink 5.2s steps(1) infinite}
.hs-pupil{transform:translate(var(--hs-lx,0px),var(--hs-ly,0px));transition:transform 120ms steps(2)}
.hs-eye-happy,.hs-eye-star,.hs-eye-sad,.hs-tongue{display:none}
[data-mood="happy"] .hs-eye-open,[data-mood="jackpot"] .hs-eye-open{display:none}
[data-mood="happy"] .hs-eye-happy,[data-mood="happy"] .hs-tongue,[data-mood="jackpot"] .hs-tongue,[data-mood="jackpot"] .hs-eye-star,[data-mood="sad"] .hs-eye-sad{display:inline}
[data-mood="jackpot"] .hs-eye-star{animation:hs-twinkle 300ms steps(1) infinite}
[data-mood="spin"] .hs-eye-open{animation:none}
[data-mood="spin"] .hs-pupil{transition:none;animation:hs-roll 360ms steps(1) infinite}
[data-mood="jackpot"] .hs-trim,[data-lights="flash"] .hs-trim{animation:hs-trim 240ms steps(1) infinite}
[data-lights="chase"] .hs-bulb-0{animation:hs-bulb 500ms steps(1) infinite}
[data-lights="chase"] .hs-bulb-1{animation:hs-bulb 500ms steps(1) -250ms infinite}
[data-lights="flash"] .hs-bulb-0{animation:hs-bulb 200ms steps(1) infinite}
[data-lights="flash"] .hs-bulb-1{animation:hs-bulb 200ms steps(1) -100ms infinite}
.hs-pill{display:inline-flex;align-items:center;justify-content:center;gap:5px;height:24px;padding:0 8px 0 6px;border:2px solid ${NEON};background:${BLACK};color:${YELLOW};font-size:14px;font-weight:700;line-height:1;font-variant-numeric:tabular-nums;white-space:nowrap;box-shadow:0 2px 0 rgba(0,0,0,.5),0 0 8px rgba(255,90,20,.25)}
.hs-row{position:absolute;left:${MACHINE_LEFT + 2}px;top:${MACHINE_TOP + MACHINE.height + 8}px;display:flex;gap:5px;pointer-events:auto}
.hs-wallet.hs-paid,.hs-bet.hs-paid{animation:hs-pop 240ms steps(3) 1}
.hs-bet{padding:0 8px;cursor:pointer}
.hs-input{flex:none;width:54px;height:24px;padding:0;border:2px solid ${NEON};border-radius:0;background:${BLACK};color:${YELLOW};font-family:inherit;font-size:14px;font-weight:700;text-align:center;user-select:text;-webkit-user-select:text}
.hs-input:focus{outline:2px solid ${YELLOW};outline-offset:1px}
.hs-bet:hover,.hs-pig:hover .hs-pill,.hs-pig[aria-expanded="true"] .hs-pill{background:${NEON};color:${BLACK}}
.hs-pig{position:absolute;left:2px;top:${MACHINE_TOP + MACHINE.height - 44}px;width:74px;height:76px;padding:0;border:0;background:transparent;display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer;pointer-events:auto}
.hs-pig svg{display:block;overflow:visible;filter:drop-shadow(0 3px 0 rgba(0,0,0,.45))}
.hs-pig-art{position:relative;height:48px;transform-origin:50% 100%}
.hs-pig-eye{animation:hs-pig-eye 3.4s steps(1) infinite}
.hs-pig:hover .hs-pig-art{animation:hs-wiggle 480ms steps(4) 1}
.hs-pig.hs-ready .hs-pig-art{animation:hs-wiggle 1.6s steps(4) infinite}
.hs-pig.hs-fed .hs-pig-art{animation:hs-pop 240ms steps(3) 1}
.hs-badge{position:absolute;right:-10px;top:-8px;min-width:20px;height:18px;padding:0 4px;border:2px solid ${BLACK};background:${HOT};color:${YELLOW};font-size:13px;font-weight:700;line-height:15px;text-align:center}
.hs-badge[hidden]{display:none}
.hs-message{position:absolute;top:0;transform:translateX(-50%);max-width:min(380px,calc(100vw - 16px));padding:3px 9px;border:2px solid ${NEON};background:${BLACK};color:${YELLOW};font-size:14px;font-weight:700;line-height:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:0;transition:opacity 100ms steps(2);box-shadow:0 2px 0 rgba(0,0,0,.5),0 0 10px rgba(255,90,20,.3)}
.hs-message.hs-show{opacity:1}
.hs-message.hs-loud{border-color:${YELLOW};background:${HOT};color:#fff7e6;animation:hs-loud 300ms steps(1) infinite}
.hs-float{position:absolute;transform:translateX(-50%);padding:0 6px;border:2px solid ${BLACK};background:${YELLOW};color:${BLACK};font-size:16px;font-weight:700;line-height:19px;white-space:nowrap;animation:hs-rise 1400ms steps(9) 1 forwards}
.hs-coin{position:absolute;left:0;top:0;width:14px;height:14px;margin:-7px 0 0 -7px;pointer-events:none}
.hs-coin svg{display:block}
.hs-panel{position:absolute;width:258px;max-width:calc(100vw - 16px);max-height:calc(100vh - 56px);overflow:auto;padding:9px 10px;border:2px solid ${NEON};background:${BLACK};color:${BONE};box-shadow:0 4px 0 rgba(0,0,0,.5),0 0 18px rgba(255,90,20,.3);font-size:13px;line-height:1.3;pointer-events:auto;opacity:0;visibility:hidden;transition:opacity 100ms steps(2),visibility 0s linear 100ms;user-select:none}
.hs-banking .hs-panel{opacity:1;visibility:visible;transition:opacity 100ms steps(2),visibility 0s}
.hs-head{display:flex;align-items:center;justify-content:space-between;color:${YELLOW};font-weight:700;font-size:17px}
.hs-head span{display:inline-flex;align-items:center;gap:5px}
.hs-line{display:flex;align-items:center;gap:6px;padding:5px 0;border-top:2px solid ${NEON_DIM}}
.hs-head + .hs-line{margin-top:6px}
.hs-line-label{flex:1;min-width:0;color:${NEON};font-weight:700;font-size:15px}
.hs-small{display:block;color:${BONE};font-weight:400;font-size:12px;letter-spacing:.02em;opacity:.85}
.hs-btn{flex:none;min-width:36px;height:24px;padding:0 8px;border:2px solid ${NEON};background:${BLACK};color:${YELLOW};font-size:14px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:4px}
.hs-btn:hover{background:${NEON};color:${BLACK}}
.hs-btn[aria-disabled="true"]{opacity:.35}
.hs-btn.hs-go{border-color:${YELLOW};background:${YELLOW};color:${BLACK}}
.hs-btn.hs-go:hover{background:${HOT};border-color:${HOT};color:#fff7e6}
.hs-pays{display:grid;grid-template-columns:1fr 1fr;gap:3px 12px;padding:7px 0 3px;border-top:2px solid ${NEON_DIM}}
.hs-pay{display:flex;align-items:center;gap:1px;color:${YELLOW};font-size:14px;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
.hs-pay span{margin-left:auto}
.hs-note{padding-top:5px;font-size:12px;letter-spacing:.02em;min-height:15px}
.hs-foot{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:6px;padding-top:6px;border-top:2px solid ${NEON_DIM};font-size:12px;letter-spacing:.02em}
@keyframes hs-blink{0%,96%{transform:scaleY(1)}97%,100%{transform:scaleY(.01)}}
@keyframes hs-roll{0%{transform:translate(2px,0)}25%{transform:translate(0,2px)}50%{transform:translate(-2px,0)}75%{transform:translate(0,-2px)}}
@keyframes hs-twinkle{0%{opacity:1}50%{opacity:.55}}
@keyframes hs-bulb{0%{fill:${YELLOW}}50%{fill:${BLOOD}}}
@keyframes hs-trim{0%{fill:${YELLOW}}50%{fill:${NEON}}}
@keyframes hs-loud{0%{background:${HOT}}50%{background:${BLOOD}}}
@keyframes hs-pig-eye{0%,90%{fill:${YELLOW}}91%,100%{fill:${NEON_DIM}}}
@keyframes hs-thump{0%{transform:none}34%{transform:translateY(2px)}67%{transform:translateY(-1px)}100%{transform:none}}
@keyframes hs-no{0%,100%{transform:none}25%{transform:translateX(-4px)}50%{transform:translateX(4px)}75%{transform:translateX(-2px)}}
@keyframes hs-party{0%,100%{transform:none}25%{transform:translate(-2px,-4px)}50%{transform:translateY(0)}75%{transform:translate(2px,-4px)}}
@keyframes hs-land{0%{transform:translateY(-6px)}50%{transform:translateY(2px)}100%{transform:none}}
@keyframes hs-hit{0%{background:${YELLOW};box-shadow:inset 0 0 0 2px ${HOT}}50%{background:${BLOOD};box-shadow:none}}
@keyframes hs-pop{0%{transform:none}34%{transform:translateY(-3px)}67%{transform:translateY(1px)}100%{transform:none}}
@keyframes hs-wiggle{0%,100%{transform:none}25%{transform:translateY(-3px)}50%{transform:none}75%{transform:translateY(-2px)}}
@keyframes hs-rise{0%{opacity:0;margin-top:8px}12%{opacity:1}75%{opacity:1}100%{opacity:0;margin-top:-26px}}
@media (prefers-reduced-motion: reduce){.hs-machine,.hs-pig-art,.hs-pig-eye,.hs-eye-open,.hs-pupil,.hs-reel,.hs-reel .hs-strip,.hs-wallet,.hs-bet,.hs-bulb,.hs-trim,.hs-eye-star,.hs-message{animation:none!important}.hs-message,.hs-panel,.hs-banking .hs-panel{transition:none}.hs-coin{display:none}.hs-float{animation-duration:1ms;animation-delay:1600ms;animation-fill-mode:both}}
`

const make = (tag, className, html) => {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (html) node.innerHTML = html
  if (tag === 'button') node.type = 'button'
  return node
}

const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
const randomSymbol = () => SYMBOL_IDS[Math.floor(Math.random() * SYMBOL_IDS.length)]
const cell = id => `<div class="hs-cell">${drawSymbol(id)}</div>`

/**
 * `onAction(action, options)` runs an action and returns the engine's answer plus `view`, the game
 * as it is afterwards. `sounds` is the player from sounds.js.
 */
export function createOverlay({ ctx, position, sounds, onAction, onMoved, onMuted }) {
  const style = make('style')
  style.textContent = CSS

  const box = make('div', 'hs-box')
  box.dataset.hermesSlots = 'box'

  const message = make('div', 'hs-message')
  message.setAttribute('role', 'status')

  const machine = make('div', 'hs-machine', drawMachine())
  const pot = make('div', 'hs-pot')
  const reelBox = make('div', 'hs-reels')
  // Each reel shows three symbols. `cells` are the ones on screen once it has stopped.
  const reels = Array.from({ length: COLUMNS }, () => {
    const reel = make('div', 'hs-reel')
    const strip = make('div', 'hs-strip')
    reel.append(strip)
    reelBox.append(reel)
    return { cells: [], reel, strip, symbols: [] }
  })
  const fill = (entry, symbols) => {
    entry.symbols = symbols
    entry.strip.innerHTML = symbols.map(cell).join('')
    entry.cells = [...entry.strip.children]
  }
  reels.forEach((entry, i) => fill(entry, START_SCREEN[i]))
  const leverHolder = make('div', '', drawLever())
  const lever = {
    armIn: leverHolder.querySelector('.hs-arm-in'),
    armOut: leverHolder.querySelector('.hs-arm-out'),
    knob: leverHolder.querySelector('.hs-knob'),
    svg: leverHolder.firstElementChild
  }
  const body = make('button', 'hs-body')
  body.dataset.hermesSlots = 'machine'
  const pull = make('button', 'hs-pull')
  pull.dataset.hermesSlots = 'lever'
  pull.setAttribute('aria-label', 'Pull the lever')
  pull.title = 'Drag the lever down and let go'
  machine.append(pot, reelBox, lever.svg, body, pull)

  const pig = make('button', 'hs-pig')
  pig.dataset.hermesSlots = 'pig'
  pig.setAttribute('aria-haspopup', 'dialog')
  pig.setAttribute('aria-expanded', 'false')
  const pigArt = make('div', 'hs-pig-art', PIG)
  const badge = make('div', 'hs-badge')
  badge.hidden = true
  pigArt.append(badge)
  const saved = make('div', 'hs-pill hs-saved')
  pig.append(pigArt, saved)

  const row = make('div', 'hs-row')
  const wallet = make('div', 'hs-pill hs-wallet')
  wallet.dataset.hermesSlots = 'wallet'
  const walletText = make('span')
  wallet.innerHTML = COIN
  wallet.append(walletText)
  const bet = make('button', 'hs-pill hs-bet')
  bet.dataset.hermesSlots = 'bet'
  row.append(wallet, bet)

  // The piggy bank's panel.

  const panel = make('div', 'hs-panel')
  panel.dataset.hermesSlots = 'bank'
  panel.setAttribute('role', 'dialog')
  panel.setAttribute('aria-label', 'Piggy bank')
  const panelSaved = make('span')
  const head = make('div', 'hs-head', '<span>Piggy bank</span>')
  head.append(panelSaved)

  const interestLabel = make('div', 'hs-line-label')
  const collect = make('button', 'hs-btn hs-go')
  collect.dataset.hermesSlots = 'collect'
  collect.textContent = 'Collect'
  const interestLine = make('div', 'hs-line')
  interestLine.append(interestLabel, collect)

  const amountButtons = []
  const amountLine = (action, title) => {
    const line = make('div', 'hs-line')
    const label = make('div', 'hs-line-label')
    label.textContent = title
    line.append(label)
    for (const amount of [10, 50, 'all']) {
      const button = make('button', 'hs-btn')
      button.dataset.hermesSlots = `${action}-${amount}`
      button.textContent = amount === 'all' ? 'All' : String(amount)
      button.setAttribute('aria-label', `${title} ${amount === 'all' ? 'everything' : `${amount} coins`}`)
      button.addEventListener('click', () => bank(action, { amount }))
      amountButtons.push({ action, amount, button })
      line.append(button)
    }
    return line
  }
  const saveLine = amountLine('deposit', 'Save')
  const takeLine = amountLine('withdraw', 'Take out')

  // The bet: any whole number of coins.
  const betLine = make('div', 'hs-line')
  const betLabel = make('div', 'hs-line-label')
  betLabel.textContent = 'Bet'
  const betInput = make('input', 'hs-input')
  betInput.type = 'text'
  betInput.inputMode = 'numeric'
  betInput.dataset.hermesSlots = 'bet-input'
  betInput.setAttribute('aria-label', 'Bet, in coins')
  const setBet = amount => {
    if (spinning) return
    sounds.warm()
    const result = call('bet', { bet: amount })
    note.textContent = result.message ?? ''
    sounds.play(result.done ? 'bet' : 'nope', { volume: 0.6 })
    update()
  }
  const betButton = (id, text, label, amount) => {
    const button = make('button', 'hs-btn')
    button.dataset.hermesSlots = id
    button.textContent = text
    button.setAttribute('aria-label', label)
    button.addEventListener('click', () => setBet(amount()))
    return button
  }
  betInput.addEventListener('change', () => setBet(Number(betInput.value.trim())))
  betInput.addEventListener('keydown', event => {
    // Typing here must not reach the app's own shortcuts.
    event.stopPropagation()
    if (event.key === 'Enter') betInput.blur()
  })
  betLine.append(
    betLabel,
    betButton('bet-less', '−5', 'Bet 5 coins less', () => Math.max(1, game.bet - 5)),
    betInput,
    betButton('bet-more', '+5', 'Bet 5 coins more', () => game.bet + 5),
    betButton('bet-max', 'Max', 'Bet every coin in the wallet', () => Math.max(1, game.coins))
  )

  const pays = make('div', 'hs-pays')
  const payRows = [...SYMBOLS].reverse().map(symbol => {
    const pay = make('div', 'hs-pay', drawSymbol(symbol.id, 20).repeat(3))
    const amount = make('span')
    pay.append(amount)
    pays.append(pay)
    return { amount, pay, symbol }
  })
  const note = make('div', 'hs-note')
  note.setAttribute('role', 'status')
  const PAIRS = 'Three in a line pays: across, down or diagonal. A whole row pays 10 times more.'

  const foot = make('div', 'hs-foot')
  const stats = make('span')
  const mute = make('button', 'hs-btn')
  mute.dataset.hermesSlots = 'sound'
  foot.append(stats, mute)
  panel.append(head, interestLine, saveLine, takeLine, betLine, pays, note, foot)

  let current = { ...DEFAULT_POSITION, ...position }
  let game = { bet: 5, coins: 0, interest: 0, perHour: 0, savings: 0, spins: 0, best: 0 }
  // What the sign on top of the machine says.
  const SIGN = 'SLOT PET'
  let stopSign = null
  const setSign = (text, ms = 0) => {
    stopSign?.()
    stopSign = null
    pot.textContent = text
    if (ms) stopSign = ctx.setTimeout(() => setSign(SIGN), ms)
  }
  let shown = null
  let spinning = false
  let acting = false
  let stopMessage = null
  let stopMood = null
  let stopCount = null
  let stopLights = null
  let leverAt = 0
  let leverFrame = 0

  /** Runs an action. The wallet waits until the caller shows what happened. */
  const call = (action, options) => {
    acting = true
    try {
      return onAction(action, options) ?? {}
    } finally {
      acting = false
    }
  }

  const place = () => {
    const x = window.innerWidth - WIDTH - current.right
    const y = window.innerHeight - HEIGHT - current.bottom
    box.style.left = `${Math.min(Math.max(0, x), Math.max(0, window.innerWidth - WIDTH))}px`
    box.style.top = `${Math.min(Math.max(TOP_LIMIT, y), Math.max(TOP_LIMIT, window.innerHeight - HEIGHT - BOTTOM_LIMIT))}px`
    placePanel()
  }

  /** The panel goes above the machine when there is room, and otherwise beside or below it. */
  function placePanel() {
    const tall = panel.offsetHeight || 330
    const top = box.offsetTop
    const left = box.offsetLeft
    panel.style.left = panel.style.right = panel.style.top = panel.style.bottom = 'auto'
    if (top - tall - 8 >= 0) {
      panel.style.right = '0px'
      panel.style.bottom = `${HEIGHT + 4}px`
    } else if (left - 266 >= 0) {
      panel.style.right = `${WIDTH + 4}px`
      panel.style.top = `${Math.min(0, window.innerHeight - 8 - tall - top)}px`
    } else if (left + WIDTH + 266 <= window.innerWidth) {
      panel.style.left = `${WIDTH + 4}px`
      panel.style.top = `${Math.min(0, window.innerHeight - 8 - tall - top)}px`
    } else {
      // Nowhere fits: sit over the machine, as high as the window allows.
      panel.style.right = '0px'
      panel.style.top = `${8 - top}px`
    }
  }

  const hideMessage = () => {
    stopMessage?.()
    stopMessage = null
    message.classList.remove('hs-show')
  }

  const say = (text, ms = MESSAGE_MS, loud = false) => {
    hideMessage()
    if (!text) return
    message.textContent = text
    message.classList.toggle('hs-loud', loud)
    message.classList.add('hs-show')
    // Keep the whole line inside the window, even with the machine at the screen's edge.
    const half = message.offsetWidth / 2 + 6
    const middle = MACHINE_LEFT + 72
    message.style.left = `${Math.max(half - box.offsetLeft, Math.min(middle, window.innerWidth - half - box.offsetLeft))}px`
    stopMessage = ctx.setTimeout(hideMessage, ms)
  }

  const pulse = (node, name, ms = 600) => {
    node.classList.remove(name)
    void node.offsetWidth
    node.classList.add(name)
    ctx.setTimeout(() => node.classList.remove(name), ms)
  }

  const setMood = (mood, ms = 0) => {
    stopMood?.()
    stopMood = null
    if (mood) machine.dataset.mood = mood
    else delete machine.dataset.mood
    machine.style.setProperty('--hs-lx', '0px')
    machine.style.setProperty('--hs-ly', mood === 'sad' ? '2.5px' : '0px')
    if (mood && ms) stopMood = ctx.setTimeout(() => setMood(''), ms)
  }

  const setLights = (lights, ms = 0) => {
    stopLights?.()
    stopLights = null
    if (lights) machine.dataset.lights = lights
    else delete machine.dataset.lights
    if (lights && ms) stopLights = ctx.setTimeout(() => setLights(''), ms)
  }

  const centerOf = node => {
    const a = node.getBoundingClientRect()
    const b = box.getBoundingClientRect()
    return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 }
  }
  const trayPoint = () => ({ x: MACHINE_LEFT + MACHINE.tray.x, y: MACHINE_TOP + MACHINE.tray.y })

  /** Throws `count` coins from one point to another, in little arcs. */
  const throwCoins = (from, to, count, gap = 55) => {
    if (calm() || typeof box.animate !== 'function') return
    for (let i = 0; i < count; i++) {
      const coin = make('div', 'hs-coin', COIN)
      const side = (Math.random() - 0.5) * 44
      const lift = 16 + Math.random() * 26
      const mid = { x: (from.x + to.x) / 2 + side, y: Math.min(from.y, to.y) - lift }
      coin.style.opacity = '0'
      box.append(coin)
      const flight = coin.animate(
        [
          { opacity: 1, transform: `translate(${from.x}px,${from.y}px) scale(.6)`, easing: 'ease-out' },
          { opacity: 1, transform: `translate(${mid.x}px,${mid.y}px) scale(1.1) rotate(${side * 4}deg)`, easing: 'ease-in', offset: 0.45 },
          { opacity: 1, transform: `translate(${to.x}px,${to.y}px) scale(.8) rotate(${side * 8}deg)` }
        ],
        { delay: i * gap, duration: 620 + Math.random() * 180, fill: 'backwards' }
      )
      flight.onfinish = flight.oncancel = () => coin.remove()
    }
  }

  const float = (text, at) => {
    const node = make('div', 'hs-float')
    node.textContent = text
    node.style.left = `${at.x}px`
    node.style.top = `${at.y}px`
    box.append(node)
    ctx.setTimeout(() => node.remove(), 1700)
  }

  const showWallet = value => {
    shown = value
    walletText.textContent = String(value)
  }

  /** Counts the wallet up or down to `target`, ticking as it climbs. */
  const countTo = (target, ms = 700) => {
    stopCount?.()
    stopCount = null
    if (shown === null || shown === target || calm()) {
      showWallet(target)
      return
    }
    const from = shown
    const steps = Math.min(14, Math.abs(target - from))
    let step = 0
    const next = () => {
      step += 1
      showWallet(step >= steps ? target : Math.round(from + ((target - from) * step) / steps))
      if (target > from) sounds.play('count', { rate: 0.9 + (step / steps) * 0.5, volume: 0.5 })
      stopCount = step >= steps ? null : ctx.setTimeout(next, ms / steps)
    }
    next()
    pulse(wallet, 'hs-paid')
  }

  // The lever.

  const drawLeverAt = amount => {
    leverAt = amount
    const shape = leverShape(Math.max(0, Math.min(1, amount)))
    for (const arm of [lever.armOut, lever.armIn]) {
      arm.setAttribute('x1', shape.x0)
      arm.setAttribute('y1', shape.y0)
      arm.setAttribute('x2', shape.x)
      arm.setAttribute('y2', shape.y)
    }
    // The knob keeps to the art's pixel grid, so it only ever grows by one step.
    lever.knob.setAttribute('transform', `translate(${shape.x} ${shape.y})${shape.r > 9.6 ? ' scale(1.2)' : ''}`)
  }

  /** Moves the lever to `target` over `ms`. With `spring` it overshoots and settles, like a let-go. */
  const moveLever = (target, ms, spring, then) => {
    cancelAnimationFrame(leverFrame)
    if (calm()) {
      drawLeverAt(target)
      then?.()
      return
    }
    const from = leverAt
    const start = performance.now()
    const frame = time => {
      const k = Math.min(1, (time - start) / ms)
      const eased = spring ? 1 - Math.exp(-5.5 * k) * Math.cos(11 * k) * (1 - k) : k * k * (3 - 2 * k)
      drawLeverAt(from + (target - from) * eased)
      if (k < 1) leverFrame = requestAnimationFrame(frame)
      else then?.()
    }
    leverFrame = requestAnimationFrame(frame)
  }

  const letGo = () => {
    sounds.play('release', { volume: 0.5 })
    moveLever(0, 520, true)
  }

  // The reels.

  const refuse = text => {
    sounds.play('nope', { volume: 0.6 })
    pulse(machine, 'hs-no')
    say(text)
  }

  const celebrate = result => {
    const to = centerOf(wallet)
    const from = trayPoint()
    // Beside the machine, over the pig, so the amount never covers the line above it.
    const top = { x: MACHINE_LEFT - 22, y: MACHINE_TOP + 110 }
    if (result.kind === 'jackpot') {
      setMood('jackpot', 4200)
      setLights('flash', 4200)
      pulse(machine, 'hs-party', 2700)
      for (const delay of [0, 420, 840]) sounds.play('bell', { delay, volume: 0.7 })
      for (const delay of [250, 800, 1350, 1900]) sounds.play('coins', { delay, volume: 0.8 })
      throwCoins(from, to, 26, 70)
      float(`+${result.win}`, top)
      ctx.setTimeout(() => countTo(game.coins, 2000), 500)
    } else if (result.kind === 'big') {
      setMood('happy', 2600)
      setLights('flash', 2400)
      pulse(machine, 'hs-party', 1100)
      sounds.play('bell', { volume: 0.5 })
      for (const delay of [200, 700]) sounds.play('coins', { delay, volume: 0.8 })
      throwCoins(from, to, 12)
      float(`+${result.win}`, top)
      ctx.setTimeout(() => countTo(game.coins, 1000), 450)
    } else if (result.kind === 'win') {
      setMood('happy', 1800)
      setLights('flash', 1300)
      sounds.play('pair', { volume: 0.8 })
      sounds.play('coins', { delay: 150, volume: 0.7 })
      throwCoins(from, to, 6)
      float(`+${result.win}`, top)
      ctx.setTimeout(() => countTo(game.coins), 400)
    } else if (result.kind === 'small') {
      setMood('')
      sounds.play('pair', { volume: 0.8 })
      throwCoins(from, to, 2)
      float(`+${result.win}`, top)
      ctx.setTimeout(() => countTo(game.coins, 250), 350)
    } else {
      setMood('sad', 1300)
      sounds.play('lose', { volume: 0.55 })
      countTo(game.coins)
    }
    if (result.gift && result.kind === 'miss') sounds.play('coins', { delay: 350, volume: 0.6 })
    // Every cell on a paying line lights up.
    for (const line of result.lines) for (const [column, row] of line.cells) pulse(reels[column].cells[row], 'hs-hit', 1900)
    setSign(result.kind === 'jackpot' ? 'JACKPOT' : result.win ? `WIN ${result.win}` : 'NO LUCK', result.kind === 'jackpot' ? 5200 : MESSAGE_MS)
    say(result.message, result.kind === 'jackpot' ? 5200 : MESSAGE_MS, result.kind === 'jackpot' || result.kind === 'big')
  }

  /** Spins to the screen the rules already settled, then celebrates or commiserates. */
  const roll = result => {
    spinning = true
    hideMessage()
    setMood('spin')
    setLights('chase')
    setSign('GOOD LUCK')
    showWallet(result.view.coins - result.win)
    pulse(wallet, 'hs-paid')
    if (result.gift) float(`+${result.gift}`, centerOf(wallet))
    const quick = calm() || typeof reels[0].strip.animate !== 'function'
    const times = reels.map((_, i) => (quick ? 100 + i * 40 : 800 + i * 330))
    let ticking = !quick
    const tick = () => {
      if (!ticking) return
      sounds.play('tick', { rate: 0.95 + Math.random() * 0.2, volume: 0.32 })
      ctx.setTimeout(tick, 68)
    }
    tick()
    reels.forEach((entry, i) => {
      const extra = Math.round(times[i] / 40)
      fill(entry, [...entry.symbols, ...Array.from({ length: extra }, randomSymbol), ...result.grid[i]])
      const run = quick
        ? null
        : entry.strip.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-(entry.symbols.length - ROWS) * CELL}px)` }], {
            duration: times[i],
            easing: 'cubic-bezier(.3,.34,.5,1)',
            fill: 'forwards'
          })
      ctx.setTimeout(() => {
        run?.cancel()
        fill(entry, result.grid[i])
        pulse(entry.reel, 'hs-land', 300)
        pulse(machine, 'hs-thump', 300)
        sounds.play(`stop${(i % 3) + 1}`, { rate: 1 - i * 0.04, volume: 0.75 })
        if (i === reels.length - 1) {
          ticking = false
          ctx.setTimeout(() => {
            spinning = false
            setLights('')
            celebrate(result)
            update()
          }, 140)
        }
      }, times[i])
    })
  }

  /** Asks the rules for a spin. Returns whether the reels started. */
  const spin = () => {
    if (spinning) return false
    sounds.warm()
    const result = call('spin')
    if (!result.done) {
      refuse(result.message ?? 'The reels are stuck.')
      return false
    }
    roll(result)
    return true
  }

  /** A click or key: the lever pulls itself, then the reels go. */
  const pullForMe = () => {
    if (spinning) return
    sounds.warm()
    moveLever(1, 170, false, () => {
      sounds.play('lever', { volume: 0.8 })
      spin()
      letGo()
    })
  }

  let grab = null
  pull.addEventListener('pointerdown', event => {
    if (event.button !== 0) return
    sounds.warm()
    cancelAnimationFrame(leverFrame)
    pull.setPointerCapture(event.pointerId)
    grab = { from: leverAt, moved: false, notch: 0, y: event.clientY }
    machine.style.setProperty('--hs-lx', '2.5px')
  })
  pull.addEventListener('pointermove', event => {
    if (!grab) return
    const dy = event.clientY - grab.y
    if (Math.abs(dy) >= 3) grab.moved = true
    const amount = Math.max(0, Math.min(1, grab.from + dy / TRAVEL))
    const notch = Math.floor(amount * 5)
    if (notch !== grab.notch) {
      grab.notch = notch
      sounds.play('notch', { rate: 0.8 + notch * 0.08, volume: 0.6 })
    }
    drawLeverAt(amount)
    machine.style.setProperty('--hs-ly', `${-2 + amount * 5}px`)
  })
  const drop = () => {
    const held = grab
    grab = null
    if (!held) return
    machine.style.setProperty('--hs-lx', '0px')
    machine.style.setProperty('--hs-ly', '0px')
    if (!held.moved) {
      pullForMe()
    } else if (leverAt >= PULL_COMMIT) {
      if (spinning) {
        letGo()
      } else {
        sounds.play('lever', { volume: 0.8 })
        spin()
        letGo()
      }
    } else {
      letGo()
      if (leverAt > 0.08 && !spinning) say('Pull it all the way down.', 1800)
    }
  }
  pull.addEventListener('pointerup', drop)
  pull.addEventListener('pointercancel', () => {
    grab = null
    letGo()
  })
  pull.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    pullForMe()
  })

  // The cabinet. Dragging it moves the machine, and a click spins.

  let drag = null
  body.addEventListener('pointerdown', event => {
    if (event.button !== 0) return
    body.setPointerCapture(event.pointerId)
    drag = { moved: false, x: event.clientX, y: event.clientY, left: box.offsetLeft, top: box.offsetTop }
  })
  body.addEventListener('pointermove', event => {
    if (!drag) return
    const dx = event.clientX - drag.x
    const dy = event.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < DRAG_START) return
    drag.moved = true
    current = { bottom: window.innerHeight - HEIGHT - (drag.top + dy), right: window.innerWidth - WIDTH - (drag.left + dx) }
    place()
  })
  body.addEventListener('pointerup', () => {
    const finished = drag
    drag = null
    if (finished?.moved) {
      current = { bottom: window.innerHeight - HEIGHT - box.offsetTop, right: window.innerWidth - WIDTH - box.offsetLeft }
      onMoved(current)
    } else if (finished) {
      pullForMe()
    }
  })
  body.addEventListener('pointercancel', () => {
    drag = null
  })
  body.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    pullForMe()
  })

  // The bet, and the piggy bank.

  bet.addEventListener('click', () => {
    if (spinning) return
    sounds.warm()
    const result = call('bet')
    if (!result.done) return
    sounds.play('bet', { rate: 0.85 + Math.max(0, BETS.indexOf(result.view.bet)) * 0.12, volume: 0.6 })
    pulse(bet, 'hs-paid')
    update()
  })

  const isBanking = () => box.classList.contains('hs-banking')

  function toggleBank(open) {
    if (open === isBanking()) return
    if (open) {
      note.textContent = PAIRS
      update()
    }
    box.classList.toggle('hs-banking', open)
    pig.setAttribute('aria-expanded', String(open))
    sounds.play('click', { volume: 0.5 })
    if (open) {
      placePanel()
      collect.focus({ preventScroll: true })
    }
  }

  function bank(action, options) {
    sounds.warm()
    const result = call(action, options)
    note.textContent = result.message ?? ''
    if (!result.done) {
      sounds.play('nope', { volume: 0.5 })
      return result
    }
    const pigAt = centerOf(pigArt)
    const walletAt = centerOf(wallet)
    const moved = Math.abs(result.coins)
    if (action === 'deposit') {
      sounds.play('deposit', { volume: 0.8 })
      throwCoins(walletAt, { x: pigAt.x, y: pigAt.y - 14 }, Math.min(8, Math.ceil(moved / 10)), 60)
      ctx.setTimeout(() => pulse(pig, 'hs-fed'), 420)
    } else if (action === 'withdraw') {
      sounds.play('withdraw', { volume: 0.9 })
      throwCoins(pigAt, walletAt, Math.min(8, Math.ceil(moved / 10)), 60)
    } else {
      sounds.play('pair', { volume: 0.8 })
      sounds.play('coins', { delay: 220, volume: 0.6 })
      throwCoins(pigAt, walletAt, Math.min(10, moved + 2), 60)
      float(`+${moved}`, { x: pigAt.x, y: pigAt.y - 34 })
    }
    update()
    if (!spinning) countTo(game.coins, 450)
    return result
  }

  pig.addEventListener('click', () => {
    sounds.warm()
    toggleBank(!isBanking())
  })
  collect.addEventListener('click', () => bank('collect'))
  const toggleSound = () => {
    const muted = !sounds.muted
    sounds.setMuted(muted)
    onMuted(muted)
    if (!muted) sounds.play('click')
    update()
    return muted
  }
  mute.addEventListener('click', toggleSound)
  panel.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return
    event.preventDefault()
    toggleBank(false)
    pig.focus({ preventScroll: true })
  })

  const rate = perHour => (perHour >= 10 ? Math.round(perHour) : perHour >= 1 ? perHour.toFixed(1) : perHour.toFixed(2)).toString()

  /** Draws everything that follows the game. The wallet is left alone while the reels turn. */
  function update() {
    if (!spinning && !acting) {
      if (shown === null) showWallet(game.coins)
    }
    wallet.title = `${game.coins} coins in your wallet`
    wallet.setAttribute('aria-label', wallet.title)
    bet.textContent = `BET ${game.bet}`
    if (document.activeElement !== betInput) betInput.value = String(game.bet)
    bet.title = `Each spin costs ${game.bet} coins. Click to change`
    bet.setAttribute('aria-label', bet.title)
    saved.innerHTML = `${COIN}<span>${game.savings}</span>`
    badge.hidden = game.interest < 1
    badge.textContent = `+${game.interest}`
    pig.classList.toggle('hs-ready', game.interest >= 1)
    const pigLabel = `Piggy bank: ${game.savings} saved${game.interest ? `, ${game.interest} interest ready` : ''}. Open`
    pig.title = pigLabel
    pig.setAttribute('aria-label', pigLabel)
    body.title = `Click to spin for ${game.bet} coins. Drag to move`
    body.setAttribute('aria-label', `Slot machine. Spin for ${game.bet} coins`)

    panelSaved.innerHTML = `${COIN}<span>${game.savings} saved</span>`
    const earning = game.savings
      ? game.interestFull
        ? 'Full. Collect it to earn more.'
        : `Earning ${rate(game.perHour)} an hour.`
      : `Saved coins earn ${RATE_PER_HOUR * 100}% an hour.`
    for (const { amount, pay, symbol } of payRows) {
      const coins = linePay(symbol.id, game.bet)
      amount.textContent = String(coins)
      pay.title = `Three ${symbol.name} in a line pay ${coins} coins at this bet`
    }
    interestLabel.innerHTML = `Interest: ${game.interest}<span class="hs-small"></span>`
    interestLabel.lastElementChild.textContent = `${earning} Holds up to ${INTEREST_HOURS} hours.`
    collect.setAttribute('aria-disabled', String(game.interest < 1))
    for (const { action, amount, button } of amountButtons) {
      const have = action === 'deposit' ? game.coins : game.savings
      button.setAttribute('aria-disabled', String(amount === 'all' ? have < 1 : have < amount))
    }
    stats.textContent = `${game.spins} spins · best win ${game.best}`
    mute.innerHTML = `${SPEAKER(!sounds.muted)}<span>${sounds.muted ? 'Sound off' : 'Sound on'}</span>`
    mute.setAttribute('aria-pressed', String(!sounds.muted))
  }

  ctx.addEventListener(
    document,
    'pointerdown',
    event => {
      if (!box.contains(event.target)) toggleBank(false)
    },
    true
  )
  ctx.addEventListener(window, 'resize', place)

  box.append(machine, pig, row, message, panel)
  document.body.append(style, box)
  drawLeverAt(0)
  setSign(SIGN)
  place()
  ctx.onDispose(() => {
    cancelAnimationFrame(leverFrame)
    box.remove()
    style.remove()
  })

  return {
    /** `view` is what `describe` returns. */
    render(view) {
      const before = game
      game = view
      update()
      // A change from somewhere else, such as the palette, shows up in the wallet straight away.
      if (!spinning && !acting && shown !== null && shown !== view.coins && before !== view) countTo(view.coins, 450)
    },
    say,
    setHidden(hidden) {
      if (hidden) toggleBank(false)
      box.hidden = hidden
      if (!hidden) place()
    },
    spin: pullForMe,
    toggleBank() {
      toggleBank(!isBanking())
    },
    /** Switches the sound on or off and returns whether it is now muted. */
    toggleSound,
    /** Runs a piggy bank action with its sounds and coins, as if its button was pressed. */
    bank
  }
}
