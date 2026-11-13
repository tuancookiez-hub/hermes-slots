import assert from 'node:assert/strict'
import { test } from 'node:test'

import { act, BETS, COLUMNS, createGame, describe, FULL_ROW, GIFT, HOUR, interestCap, LINES, linePay, restoreGame, returnToPlayer, ROWS, score, settle, STOPS, SYMBOLS, symbolAt } from '../src/engine.js'

const T0 = 1_800_000_000_000
const LETTERS = { c: 'cherry', l: 'lemon', v: 'clover', b: 'bell', d: 'diamond', 7: 'seven' }
// The roll that lands in the middle of a symbol's stops.
const rollFor = id => {
  let stop = 0
  for (const symbol of SYMBOLS) {
    if (symbol.id === id) return (stop + 0.5) / STOPS
    stop += symbol.weight
  }
  throw new Error(id)
}
/** A screen written as three rows of five letters, top row first. */
const screen = rows => Array.from({ length: COLUMNS }, (_, column) => rows.map(row => LETTERS[row[column]]))
const rolls = rows => screen(rows).flat().map(rollFor)
const spin = (game, rows, now = T0) => act(game, 'spin', now, { rolls: rolls(rows) })
// No three in a line anywhere.
const NOTHING = ['clcbl', 'lbvdc', 'cvlbc']

test('every stop maps to a symbol by weight', () => {
  const counts = {}
  for (let stop = 0; stop < STOPS; stop++) {
    const id = symbolAt(stop / STOPS)
    counts[id] = (counts[id] ?? 0) + 1
  }
  for (const symbol of SYMBOLS) assert.equal(counts[symbol.id], symbol.weight)
  assert.equal(symbolAt(0.999999), 'seven')
})

test('there are twenty lines: nine across, five down, six diagonal', () => {
  assert.equal(LINES.length, 20)
  for (const line of LINES) {
    assert.equal(line.length, 3)
    for (const [column, row] of line) assert.ok(column >= 0 && column < COLUMNS && row >= 0 && row < ROWS)
  }
  assert.equal(new Set(LINES.map(line => JSON.stringify(line))).size, 20)
})

test('the pay table gives back a little under what goes in', () => {
  const rtp = returnToPlayer()
  assert.ok(rtp > 0.9 && rtp < 0.99, `return is ${rtp}`)
})

test('most pulls pay something', () => {
  // A fixed stream of numbers, so the test is the same every run.
  let seed = 12345
  const next = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2 ** 32
  }
  let paid = 0
  let back = 0
  const pulls = 40_000
  for (let i = 0; i < pulls; i++) {
    const result = act(createGame(T0), 'spin', T0, { rolls: Array.from({ length: 15 }, next) })
    if (result.win > 0) paid += 1
    if (result.kind !== 'jackpot') back += result.win / 5
  }
  assert.ok(paid / pulls > 0.7, `only ${paid / pulls} of pulls paid`)
  assert.ok(Math.abs(back / pulls - returnToPlayer()) < 0.08, `sampled return ${back / pulls}`)
})

test('pays are whole coins at any bet', () => {
  for (const bet of BETS) for (const symbol of SYMBOLS) assert.equal(linePay(symbol.id, bet), symbol.pays * bet)
  assert.equal(linePay('cherry', 1), 0)
  assert.equal(linePay('lemon', 1), 1)
  assert.equal(linePay('lemon', 37), 22)
  assert.equal(linePay('seven', 37), 3700)
})

test('a screen with no line costs the bet', () => {
  assert.deepEqual(score(screen(NOTHING), 5), [])
  const result = spin(createGame(T0), NOTHING)
  assert.equal(result.kind, 'miss')
  assert.equal(result.coins, -5)
  assert.equal(result.game.coins, 95)
  assert.equal(result.game.rev, 1)
})

test('lines pay across, down and on both diagonals', () => {
  const across = score(screen(['bbbcl', 'lcvdc', 'cvlbd']), 10)
  assert.deepEqual(across.map(line => [line.symbol, line.pay]), [['bell', 50]])
  const down = score(screen(['clvbl', 'lcvlc', 'cbvcd']), 10)
  assert.deepEqual(down.map(line => [line.symbol, line.cells]), [['clover', [[2, 0], [2, 1], [2, 2]]]])
  const fall = score(screen(['dlcbl', 'ldvlc', 'cbdcv']), 10)
  assert.deepEqual(fall.map(line => [line.symbol, line.pay]), [['diamond', 150]])
  const rise = score(screen(['clbvl', 'lbvcc', 'bcvcd']), 10)
  assert.deepEqual(rise.map(line => line.symbol), ['bell'])
})

test('lines add up, and a small win is less than the bet', () => {
  const result = spin(createGame(T0), ['cccbl', 'lbvdc', 'cvlbc'])
  assert.equal(result.lines.length, 1)
  assert.equal(result.win, 1)
  assert.equal(result.kind, 'small')
  assert.equal(result.game.coins, 96)
  assert.equal(result.game.wins, 0)
  const two = spin(createGame(T0), ['lllbv', 'cbvcv', 'cvlbv'])
  assert.equal(two.lines.length, 2)
  assert.equal(two.win, 3 + 10)
  assert.equal(two.kind, 'win')
  assert.equal(two.game.wins, 1)
  assert.equal(two.game.best, 13)
})

test('four in a row is two lines, and a whole row pays its bonus', () => {
  assert.equal(score(screen(['vvvvl', 'lbccd', 'cvlbc']), 5).length, 2)
  const row = score(screen(['vvvvv', 'lbccd', 'clcbc']), 5)
  assert.equal(row.filter(line => !line.full).length, 3)
  assert.equal(row.find(line => line.full).pay, FULL_ROW * 10)
  const result = spin(createGame(T0), ['vvvvv', 'lbccd', 'clcbc'])
  assert.equal(result.win, 3 * 10 + 100)
  assert.equal(result.kind, 'big')
  assert.match(result.message, /whole row/)
})

test('a line of sevens is the jackpot: 100 times the bet', () => {
  const result = spin(createGame(T0), ['7lcbl', 'l7vdc', 'cv7bc'])
  assert.equal(result.kind, 'jackpot')
  assert.equal(result.win, 500)
  assert.equal(result.game.coins, 100 - 5 + 500)
})

test('a spin needs the bet in the wallet', () => {
  let game = { ...createGame(T0), coins: 7, bet: 25 }
  assert.equal(spin(game, NOTHING).done, false)
  assert.match(spin(game, NOTHING).message, /Lower the bet/)
  game = { ...game, coins: 0, savings: 40 }
  const result = spin(game, NOTHING)
  assert.equal(result.done, false)
  assert.match(result.message, /piggy bank/)
})

test('with nothing anywhere the machine spots a few coins', () => {
  const game = { ...createGame(T0), coins: 0, bet: 25 }
  assert.equal(describe(game, T0).broke, true)
  const result = spin(game, NOTHING)
  assert.equal(result.done, true)
  assert.equal(result.gift, GIFT)
  assert.equal(result.bet, BETS[0])
  assert.equal(result.game.coins, GIFT - BETS[0])
})

test('bad rolls never change the game', () => {
  const game = createGame(T0)
  const good = rolls(NOTHING)
  for (const bad of [[], good.slice(0, 14), [...good.slice(0, 14), 1], [...good.slice(0, 14), NaN], [...good.slice(0, 14), -0.2]]) assert.equal(act(game, 'spin', T0, { rolls: bad }).done, false)
})

test('saving and taking out move coins between the wallet and the piggy bank', () => {
  let result = act(createGame(T0), 'deposit', T0, { amount: 60 })
  assert.equal(result.game.coins, 40)
  assert.equal(result.game.savings, 60)
  result = act(result.game, 'deposit', T0, { amount: 500 })
  assert.equal(result.game.savings, 100)
  assert.equal(act(result.game, 'deposit', T0, { amount: 'all' }).done, false)
  result = act(result.game, 'withdraw', T0, { amount: 'all' })
  assert.equal(result.game.coins, 100)
  assert.equal(act(result.game, 'withdraw', T0, { amount: 10 }).done, false)
})

test('savings earn 1% an hour', () => {
  const game = act(createGame(T0), 'deposit', T0, { amount: 100 }).game
  assert.equal(describe(game, T0 + 30 * 60_000).interest, 0)
  assert.equal(describe(game, T0 + HOUR).interest, 1)
  assert.equal(describe(game, T0 + 5.5 * HOUR).interest, 5)
  const result = act(game, 'collect', T0 + 5.5 * HOUR)
  assert.equal(result.coins, 5)
  assert.equal(result.game.coins, 5)
  // The half coin left over keeps counting.
  assert.equal(describe(result.game, T0 + 6 * HOUR).interest, 1)
})

test('the piggy bank holds a day of interest and no more', () => {
  const game = act(createGame(T0), 'deposit', T0, { amount: 100 }).game
  const later = describe(game, T0 + 90 * 24 * HOUR)
  assert.equal(later.interest, interestCap(100))
  assert.equal(later.interestFull, true)
})

test('interest already waiting survives a withdrawal', () => {
  let game = act(createGame(T0), 'deposit', T0, { amount: 100 }).game
  game = act(game, 'withdraw', T0 + 10 * HOUR, { amount: 'all' }).game
  assert.equal(describe(game, T0 + 20 * HOUR).interest, 10)
  assert.equal(act(game, 'collect', T0 + 20 * HOUR).coins, 10)
})

test('interest is settled before savings change', () => {
  let game = act(createGame(T0), 'deposit', T0, { amount: 50 }).game
  game = act(game, 'deposit', T0 + 10 * HOUR, { amount: 50 }).game
  // Ten hours on 50, then two hours on 100.
  assert.equal(describe(game, T0 + 12 * HOUR).interest, 7)
})

test('a clock set back earns nothing twice', () => {
  const game = act(createGame(T0), 'deposit', T0, { amount: 100 }).game
  const restored = restoreGame({ ...game, interestAt: T0 + 50 * HOUR }, T0)
  assert.equal(restored.interestAt, T0)
  assert.equal(settle(game, T0 - HOUR).interest, 0)
})

test('the bet steps up, and can be set to any whole amount', () => {
  let game = createGame(T0)
  for (const bet of [10, 25, 50, 100, 5]) {
    game = act(game, 'bet', T0).game
    assert.equal(game.bet, bet)
  }
  assert.equal(act(game, 'bet', T0, { bet: 37 }).game.bet, 37)
  assert.equal(act({ ...game, bet: 37 }, 'bet', T0).game.bet, 50)
  assert.equal(act({ ...game, bet: 4000 }, 'bet', T0).game.bet, 5)
  for (const bad of [0, -5, 2.5, NaN, '10']) assert.equal(act(game, 'bet', T0, { bet: bad }).done, false)
  const big = spin({ ...game, coins: 5000, bet: 1234 }, NOTHING)
  assert.equal(big.game.coins, 5000 - 1234)
})

test('a stored game is checked before it is used, and an older one carries over', () => {
  const game = spin(createGame(T0), NOTHING).game
  assert.deepEqual(restoreGame(JSON.parse(JSON.stringify(game)), T0), game)
  assert.deepEqual(restoreGame({ ...game, v: 1 }, T0), game)
  for (const bad of [null, 4, {}, { ...game, v: 3 }, { ...game, coins: -1 }, { ...game, coins: 1.5 }, { ...game, bet: 0 }, { ...game, bet: 2.5 }, { ...game, interest: 'x' }]) assert.equal(restoreGame(bad, T0), null)
})

test('an unknown action does nothing', () => {
  assert.equal(act(createGame(T0), 'cheat', T0).done, false)
})
