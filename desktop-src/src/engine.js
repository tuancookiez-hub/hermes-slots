// The rules of the slot machine and its piggy bank. Pure functions: every one takes the time (and,
// for a spin, the random numbers) as arguments, so the tests can replay any game exactly.
// Coins are play money. Nothing here can be bought, sold or cashed out.

export const VERSION = 2
export const HOUR = 3_600_000

export const START_COINS = 100
/** Any whole bet from 1 coin up is allowed. These are the steps the BET button walks through. */
export const BETS = [5, 10, 25, 50, 100]
export const MIN_BET = 1
export const MAX_COINS = 9_999_999

/** Savings earn simple interest, and the piggy bank holds at most a day of it until it is collected. */
export const RATE_PER_HOUR = 0.01
export const INTEREST_HOURS = 24

/** When there is nothing left anywhere, the machine hands over enough for a few spins. */
export const GIFT = 20

// The screen is five reels wide and three rows tall. Every cell is drawn on its own: a symbol's
// weight is how many of a reel's 30 stops show it, and `pays` is what a line of three is worth as
// a share of the bet, rounded to whole coins.
export const COLUMNS = 5
export const ROWS = 3
export const SYMBOLS = [
  { id: 'cherry', name: 'cherries', weight: 12, pays: 0.2 },
  { id: 'lemon', name: 'lemons', weight: 8, pays: 0.6 },
  { id: 'clover', name: 'clovers', weight: 4, pays: 2 },
  { id: 'bell', name: 'bells', weight: 3, pays: 5 },
  { id: 'diamond', name: 'diamonds', weight: 2, pays: 15 },
  { id: 'seven', name: 'sevens', weight: 1, pays: 100 }
]
export const SYMBOL_IDS = SYMBOLS.map(symbol => symbol.id)
export const STOPS = SYMBOLS.reduce((sum, symbol) => sum + symbol.weight, 0)
const BY_ID = Object.fromEntries(SYMBOLS.map(symbol => [symbol.id, symbol]))
/** A whole row of one symbol pays this many lines' worth on top of the three lines inside it. */
export const FULL_ROW = 10

// Every place three in a line can sit, as [column, row] cells: nine across, five down and six
// diagonal. Lines overlap, so four in a row is two lines and five in a row is three.
export const LINES = (() => {
  const lines = []
  for (let row = 0; row < ROWS; row++) for (let column = 0; column + 2 < COLUMNS; column++) lines.push([0, 1, 2].map(i => [column + i, row]))
  for (let column = 0; column < COLUMNS; column++) lines.push([0, 1, 2].map(i => [column, i]))
  for (let column = 0; column + 2 < COLUMNS; column++) {
    lines.push([0, 1, 2].map(i => [column + i, i]))
    lines.push([0, 1, 2].map(i => [column + i, 2 - i]))
  }
  return lines
})()

export const ACTIONS = ['spin', 'bet', 'deposit', 'withdraw', 'collect']

const whole = (value, low, high) => Number.isFinite(value) && Math.floor(value) === value && value >= low && value <= high
const number = (value, low, high) => typeof value === 'number' && Number.isFinite(value) && value >= low && value <= high

export function createGame(now) {
  return { v: VERSION, rev: 0, coins: START_COINS, bet: BETS[0], savings: 0, interest: 0, interestAt: now, spins: 0, wins: 0, best: 0, updatedAt: now }
}

/** A stored game made safe to use, or null when it is not one. Version 1 games carry over as they are. */
export function restoreGame(raw, now) {
  if (typeof raw !== 'object' || raw === null || (raw.v !== VERSION && raw.v !== 1)) return null
  const ok =
    whole(raw.rev, 0, Number.MAX_SAFE_INTEGER) &&
    whole(raw.coins, 0, MAX_COINS) &&
    whole(raw.bet, MIN_BET, MAX_COINS) &&
    whole(raw.savings, 0, MAX_COINS) &&
    number(raw.interest, 0, MAX_COINS) &&
    number(raw.interestAt, 0, Number.MAX_SAFE_INTEGER) &&
    whole(raw.spins, 0, Number.MAX_SAFE_INTEGER) &&
    whole(raw.wins, 0, Number.MAX_SAFE_INTEGER) &&
    whole(raw.best, 0, Number.MAX_SAFE_INTEGER)
  if (!ok) return null
  return {
    v: VERSION,
    rev: raw.rev,
    coins: raw.coins,
    bet: raw.bet,
    savings: raw.savings,
    interest: raw.interest,
    // A clock set back must not earn a second helping of interest.
    interestAt: Math.min(raw.interestAt, now),
    spins: raw.spins,
    wins: raw.wins,
    best: raw.best,
    updatedAt: number(raw.updatedAt, 0, Number.MAX_SAFE_INTEGER) ? raw.updatedAt : now
  }
}

/** The most interest the piggy bank will hold for these savings. */
export const interestCap = savings => savings * RATE_PER_HOUR * INTEREST_HOURS

/** The game with interest worked out up to `now`. Interest already waiting is never taken away. */
export function settle(game, now) {
  const hours = Math.max(0, now - game.interestAt) / HOUR
  const earned = game.interest + game.savings * RATE_PER_HOUR * hours
  const interest = Math.min(earned, Math.max(game.interest, interestCap(game.savings)))
  return { ...game, interest, interestAt: Math.max(now, game.interestAt) }
}

/** What the screen needs to know. */
export function describe(game, now) {
  const settled = settle(game, now)
  const ready = Math.floor(settled.interest + 1e-9)
  const perHour = settled.savings * RATE_PER_HOUR
  const full = settled.savings > 0 && settled.interest >= interestCap(settled.savings) - 1e-9
  return {
    best: settled.best,
    bet: settled.bet,
    broke: settled.coins < MIN_BET && settled.savings === 0 && ready === 0,
    canSpin: settled.coins >= settled.bet,
    coins: settled.coins,
    interest: ready,
    interestFull: full,
    perHour,
    savings: settled.savings,
    spins: settled.spins,
    wins: settled.wins
  }
}

/** Picks a reel stop from `roll`, a number from 0 up to but not including 1. */
export function symbolAt(roll) {
  let stop = Math.min(STOPS - 1, Math.max(0, Math.floor(roll * STOPS)))
  for (const symbol of SYMBOLS) {
    if (stop < symbol.weight) return symbol.id
    stop -= symbol.weight
  }
  return SYMBOLS[0].id
}

/** What a line of three of this symbol pays at this bet, in whole coins. */
export const linePay = (id, bet) => Math.round(BY_ID[id].pays * bet)

/**
 * Finds every paying line on a screen. `grid[column][row]` is a symbol id. Returns the lines as
 * `{ cells, symbol, pay, full }`, where `full` marks a whole row's bonus.
 */
export function score(grid, bet) {
  const hits = []
  for (const cells of LINES) {
    const symbol = grid[cells[0][0]][cells[0][1]]
    if (cells.every(([column, row]) => grid[column][row] === symbol)) hits.push({ cells, full: false, pay: linePay(symbol, bet), symbol })
  }
  for (let row = 0; row < ROWS; row++) {
    const symbol = grid[0][row]
    if (grid.every(column => column[row] === symbol)) hits.push({ cells: grid.map((_, column) => [column, row]), full: true, pay: FULL_ROW * linePay(symbol, bet), symbol })
  }
  return hits
}

const amountOf = (value, most) => {
  if (value === 'all') return most
  return whole(value, 1, MAX_COINS) ? Math.min(value, most) : 0
}

const coins = count => `${count} ${count === 1 ? 'coin' : 'coins'}`

/**
 * Runs one action and returns `{ game, done, message, coins }`, where `coins` is the change in the
 * wallet. A spin also returns `grid` (five columns of three), `lines`, `kind` (jackpot, big, win,
 * small or miss), `win`, `bet` and `gift`. `options.rolls` is fifteen numbers from 0 up to 1 for a
 * spin, one a cell, column by column. `options.bet` or `options.amount` carry the other choices.
 */
export function act(game, action, now, options = {}) {
  const from = settle(game, now)
  const fail = message => ({ game, done: false, message, coins: 0 })
  const done = (next, message, change, extra = {}) => ({ game: { ...next, rev: from.rev + 1, updatedAt: now }, done: true, message, coins: change, ...extra })

  if (action === 'bet') {
    if (options.bet !== undefined && !whole(options.bet, MIN_BET, MAX_COINS)) return fail('Bet a whole number of coins, 1 or more.')
    // With no amount given, step up to the next size, and back to the smallest after the largest.
    const bet = options.bet ?? BETS.find(step => step > from.bet) ?? BETS[0]
    return done({ ...from, bet }, `Bet ${coins(bet)} a spin.`, 0)
  }

  if (action === 'deposit') {
    const amount = amountOf(options.amount, Math.min(from.coins, MAX_COINS - from.savings))
    if (!amount) return fail(from.coins ? 'Choose how much to save.' : 'There are no coins to save.')
    return done({ ...from, coins: from.coins - amount, savings: from.savings + amount }, `Saved ${coins(amount)}. They earn 1% an hour.`, -amount)
  }

  if (action === 'withdraw') {
    const amount = amountOf(options.amount, Math.min(from.savings, MAX_COINS - from.coins))
    if (!amount) return fail(from.savings ? 'Choose how much to take out.' : 'The piggy bank is empty.')
    return done({ ...from, coins: from.coins + amount, savings: from.savings - amount }, `Took out ${coins(amount)}.`, amount)
  }

  if (action === 'collect') {
    const amount = Math.min(Math.floor(from.interest + 1e-9), MAX_COINS - from.coins)
    if (amount < 1) return fail(from.savings ? 'No interest yet. It adds up every hour.' : 'Save some coins first, and they will earn interest.')
    return done({ ...from, coins: from.coins + amount, interest: Math.max(0, from.interest - amount) }, `Collected ${coins(amount)} of interest.`, amount)
  }

  if (action === 'spin') {
    let start = from
    let gift = 0
    if (start.coins < start.bet) {
      const broke = start.coins < MIN_BET && start.savings === 0 && Math.floor(start.interest + 1e-9) === 0
      if (!broke) {
        if (start.coins >= MIN_BET) return fail(`Not enough for a ${start.bet} coin bet. Lower the bet.`)
        return fail(start.savings ? 'Out of coins. Take some from the piggy bank.' : 'Out of coins. Collect your interest.')
      }
      // Nothing anywhere: the machine spots a few coins so the game never dead-ends.
      gift = GIFT
      start = { ...start, coins: start.coins + GIFT, bet: BETS[0] }
    }
    const rolls = options.rolls ?? []
    if (rolls.length !== COLUMNS * ROWS || !rolls.every(roll => number(roll, 0, 1) && roll < 1)) return fail('The reels are stuck.')
    const grid = Array.from({ length: COLUMNS }, (_, column) => Array.from({ length: ROWS }, (_, row) => symbolAt(rolls[column * ROWS + row])))
    const lines = score(grid, start.bet)
    const jackpot = lines.some(line => line.symbol === 'seven')
    const paid = lines.reduce((sum, line) => sum + line.pay, 0)
    const win = Math.min(paid, MAX_COINS - (start.coins - start.bet))
    const kind = jackpot ? 'jackpot' : win >= 5 * start.bet ? 'big' : win >= start.bet ? 'win' : win > 0 ? 'small' : 'miss'
    const count = lines.filter(line => !line.full).length
    const best = lines.reduce((top, line) => (!top || line.pay > top.pay ? line : top), null)
    const what = count === 1 ? `Three ${BY_ID[best.symbol].name}` : `${count} lines`
    const message = jackpot
      ? `Jackpot! Sevens pay ${coins(win)}.`
      : lines.some(line => line.full)
        ? `A whole row of ${BY_ID[best.symbol].name}! ${coins(win)}.`
        : win > 0
          ? `${what}. You win ${coins(win)}.`
          : gift
            ? `Nothing. The machine spotted you ${coins(gift)}.`
            : 'Nothing this time.'
    const next = {
      ...start,
      coins: start.coins - start.bet + win,
      spins: start.spins + 1,
      wins: start.wins + (win > start.bet ? 1 : 0),
      best: win > start.bet ? Math.max(start.best, win) : start.best
    }
    return done(next, message, next.coins - from.coins, { bet: start.bet, gift, grid, kind, lines, win })
  }

  return fail('The machine does not know that one.')
}

/** The share of all bets that the pay table gives back, before rounding to whole coins. Exact, not sampled. */
export function returnToPlayer() {
  let back = 0
  for (const symbol of SYMBOLS) {
    const chance = symbol.weight / STOPS
    back += LINES.length * chance ** 3 * symbol.pays + ROWS * chance ** COLUMNS * FULL_ROW * symbol.pays
  }
  return back
}

/** One line about the game, for labels and the status bar. */
export function summarize(view) {
  const parts = [coins(view.coins)]
  if (view.savings) parts.push(`${view.savings} saved`)
  if (view.interest) parts.push(`${view.interest} interest ready`)
  return parts.join(', ')
}
