// Hermes Slots 0.1.0, built from desktop-src/ (npm ci && npm run build). Do not edit.

// src/plugin.jsx
import { useSyncExternalStore } from "react";
import * as sdk from "@hermes/plugin-sdk";

// src/art.js
var BLACK = "#0c0707";
var SOOT = "#1a0f0d";
var RUST = "#3d231d";
var RUST_LIGHT = "#5e372b";
var RUST_DARK = "#27150f";
var STAIN = "#6f3d21";
var NEON = "#ff6a1a";
var NEON_DIM = "#8a3410";
var HOT = "#ff2a2a";
var BLOOD = "#a3131b";
var YELLOW = "#ffd21f";
var AMBER = "#e08a00";
var BONE = "#f2e6d0";
var STEEL = "#8c8c94";
var STEEL_DARK = "#4a4a52";
var PALETTE = {
  R: HOT,
  r: BLOOD,
  G: "#35d04a",
  g: "#177a2c",
  Y: YELLOW,
  y: AMBER,
  W: "#fff7e6",
  B: "#3fb4ff",
  b: "#1b62c9",
  O: NEON,
  K: BLACK,
  P: "#e87a9a",
  p: "#a94f6c",
  S: "#ffc0cf",
  E: YELLOW
};
function pixels(rows) {
  let out = "";
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const key = row[x];
      let end = x + 1;
      while (end < row.length && row[end] === key) end += 1;
      if (PALETTE[key]) out += `<rect x="${x}" y="${y}" width="${end - x}" height="1" fill="${PALETTE[key]}"${key === "E" ? ' class="hs-pig-eye"' : ""}/>`;
      x = end;
    }
  });
  return out;
}
var SYMBOL_ROWS = {
  cherry: ["......gg..", ".....g.g..", "....g..g..", "...g...g..", ".RR...RR..", "RRRR.RRRR.", "RWRR.RWRR.", "RRRr.RRRr.", ".rr...rr..", ".........."],
  lemon: ["..........", "....YYY.g.", "..YYYYYYg.", ".YYWYYYYY.", "YYWYYYYYY.", "YYYYYYYYY.", "YYYYYYYyy.", ".YYYYYyy..", "..yyyyy...", ".........."],
  clover: ["..GG..GG..", ".GGGG.GGGG", ".GGWGGGGGG", "..GGGgGGG.", "...GgGgG..", "..GGGgGGG.", ".GGGGgGGGG", ".GGGG.gGGG", "..GG..gGG.", "......gg.."],
  bell: ["....yy....", "....YY....", "...YYYY...", "..YWYYYY..", "..YWYYYY..", "..YYYYYy..", ".YYYYYYYy.", "YYYYYYYYYY", "yyyyyyyyyy", "....OO...."],
  diamond: ["..........", "..BBBBBB..", ".BWWBBBBb.", "BBWBBBBBbb", ".BBBBBBbb.", "..BBBBbb..", "...BBbb...", "....Bb....", "..........", ".........."],
  seven: ["..........", ".RRRRRRRR.", ".RWWWWWRR.", ".rr...RRr.", ".....RRr..", "....RRr...", "...RRr....", "...RRr....", "...RRr....", "...rr....."]
};
var sprite = (rows, width, height, extra = "") => `<svg viewBox="0 0 ${rows[0].length} ${rows.length}" width="${width}" height="${height}" shape-rendering="crispEdges" aria-hidden="true"${extra}>${pixels(rows)}</svg>`;
var drawSymbol = (id, size = 20) => sprite(SYMBOL_ROWS[id], size, size);
var COIN = sprite([".YYYYY.", "YYyyyYY", "YyYWYyY", "YyYYYyY", "YyYYYyY", "YYyyyYY", ".yyyyy."], 14, 14);
var SPEAKER = (on) => `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" shape-rendering="crispEdges" aria-hidden="true"><path d="M2.5 6h2.500L8 3.500v9L5 10H2.500z" fill="currentColor"/>${on ? '<path d="M10.500 6v4M13 4v8"/>' : '<path d="M10.500 6l3.500 4M14 6l-3.500 4"/>'}</svg>`;
var MACHINE = { width: 170, height: 200, pivot: { x: 148, y: 116 }, knob: { x: 158, rest: 56, pulled: 152 }, tray: { x: 72, y: 162 } };
var box = (x, y, w, h, fill, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;
var eye = (x) => box(x, 38, 14, 14, BLACK) + `<g class="hs-eye-open">${box(x + 4, 42, 6, 6, HOT, ' class="hs-pupil"')}${box(x + 6, 42, 2, 2, YELLOW, ' class="hs-pupil"')}</g><g class="hs-eye-happy">${box(x + 2, 46, 2, 4, YELLOW)}${box(x + 4, 42, 2, 4, YELLOW)}${box(x + 6, 40, 2, 4, YELLOW)}${box(x + 8, 42, 2, 4, YELLOW)}${box(x + 10, 46, 2, 4, YELLOW)}</g><g class="hs-eye-star">${box(x + 4, 40, 6, 10, YELLOW)}${box(x + 2, 42, 10, 6, YELLOW)}${box(x + 6, 44, 2, 2, HOT)}</g>` + box(x, 38, 14, 6, RUST_DARK, ' class="hs-eye-sad"');
var bulbs = [18, 38, 58, 82, 102, 122].map((x, i) => box(x, 30, 4, 4, BLOOD, ` class="hs-bulb hs-bulb-${i % 2}"`)).join("");
var hazard = Array.from({ length: 16 }, (_, i) => box(8 + i * 8, 178, 4, 6, YELLOW)).join("");
var teeth = [42, 50, 58, 66, 74, 82, 90, 98].map((x) => box(x, 152, 4, 4, BONE)).join("") + [46, 54, 62, 70, 78, 86, 94].map((x) => box(x, 168, 4, 4, BONE)).join("");
var drawMachine = () => `<svg class="hs-cabinet" viewBox="0 0 ${MACHINE.width} ${MACHINE.height}" width="${MACHINE.width}" height="${MACHINE.height}" shape-rendering="crispEdges" aria-hidden="true">` + // Feet, and the lever's mount behind the cabinet's edge.
box(14, 188, 24, 8, BLACK) + box(106, 188, 24, 8, BLACK) + box(138, 106, 14, 20, BLACK) + box(140, 108, 10, 16, STEEL_DARK) + // The cabinet: a black outline, rusted panels, a lit left edge and a shadowed right one.
box(4, 26, 136, 162, BLACK) + box(6, 28, 132, 158, RUST) + box(6, 28, 4, 158, RUST_LIGHT) + box(130, 28, 8, 158, RUST_DARK) + box(10, 28, 120, 2, RUST_LIGHT) + box(14, 146, 12, 4, STAIN) + box(18, 150, 4, 8, STAIN) + box(112, 36, 10, 4, STAIN) + box(116, 40, 4, 6, STAIN) + box(114, 160, 12, 4, STAIN) + box(24, 42, 6, 2, RUST_DARK) + box(12, 36, 2, 2, BLACK) + box(132, 148, 2, 2, BLACK) + box(12, 170, 2, 2, BLACK) + box(132, 36, 2, 2, BLACK) + box(8, 178, 128, 6, BLACK) + hazard + // The sign on top, which shows the pot.
box(26, 2, 92, 28, BLACK) + box(28, 4, 88, 24, NEON) + box(30, 6, 84, 20, BLACK) + box(10, 26, 124, 2, BLACK) + bulbs + eye(44) + eye(86) + // The screen. The reels themselves are HTML, laid over this frame.
box(8, 56, 128, 86, BLACK) + box(10, 58, 124, 82, NEON, ' class="hs-trim"') + box(14, 62, 116, 74, BLACK) + // The tray is its mouth.
box(34, 146, 76, 30, BLACK) + box(36, 148, 72, 2, NEON_DIM) + box(38, 150, 68, 24, SOOT) + teeth + box(56, 164, 32, 4, BLOOD, ' class="hs-tongue"') + box(60, 168, 24, 4, HOT, ' class="hs-tongue"') + `</svg>`;
function leverShape(pull) {
  const { knob, pivot } = MACHINE;
  const snap = (value) => Math.round(value / 2) * 2;
  const y = snap(knob.rest + (knob.pulled - knob.rest) * pull);
  const r = 8.5 + 2 * Math.sin(Math.PI * pull);
  const x = snap(knob.x + 3 * Math.sin(Math.PI * pull));
  return { r, x, y, x0: pivot.x, y0: pivot.y };
}
var drawLever = () => `<svg class="hs-lever" viewBox="0 0 ${MACHINE.width} ${MACHINE.height}" width="${MACHINE.width}" height="${MACHINE.height}" shape-rendering="crispEdges" aria-hidden="true"><line class="hs-arm-out" stroke="${BLACK}" stroke-width="8" stroke-linecap="square"/><line class="hs-arm-in" stroke="${STEEL}" stroke-width="4" stroke-linecap="butt"/>` + box(MACHINE.pivot.x - 6, MACHINE.pivot.y - 6, 12, 12, BLACK) + box(MACHINE.pivot.x - 4, MACHINE.pivot.y - 4, 8, 8, STEEL) + box(MACHINE.pivot.x - 2, MACHINE.pivot.y - 2, 4, 4, STEEL_DARK) + // The knob is a blocky ball, drawn round its own middle and moved as one piece.
`<g class="hs-knob">${box(-6, -10, 12, 20, BLACK)}${box(-10, -6, 20, 12, BLACK)}${box(-8, -8, 16, 16, BLACK)}${box(-4, -8, 8, 16, HOT)}${box(-8, -4, 16, 8, HOT)}${box(-6, -6, 12, 12, HOT)}${box(2, 2, 4, 4, BLOOD)}${box(-2, 4, 6, 2, BLOOD)}${box(4, -2, 2, 6, BLOOD)}${box(-4, -6, 4, 2, "#ff9a80")}${box(-6, -4, 2, 4, "#ff9a80")}</g></svg>`;
var PIG_ROWS = [
  "....................",
  "....pp..............",
  "...pPPp...PPPPPP....",
  "...pPPPPPPPKKKKPPP..",
  "..PPPPPPPPPPPPPPPPPp",
  ".PPPPPPPPPPPPPPPPPPp",
  "SSSPPEPPPPPPPPPPPPP.",
  "SKSPPPPPPPPPPPPPPPP.",
  "SSSPPPPPPPPPPPPPPPp.",
  ".PPPPPPPPPPPPPPPPPp.",
  "..PPPPPPPPPPPPPPPpp.",
  "...pPPPPPPPPPPPppp..",
  "...pPp.pPp..pPp.pPp.",
  "...KKK.KKK..KKK.KKK.",
  "....................",
  "...................."
];
var PIG = sprite(PIG_ROWS, 60, 48);
var GLYPH = "M3 4.500h8v8.500H3zM11 9.500h1.800V5M4.800 7h4.400v3H4.800zM6.300 7v3M7.700 7v3";

// src/engine.js
var VERSION = 2;
var HOUR = 36e5;
var START_COINS = 100;
var BETS = [5, 10, 25, 50, 100];
var MIN_BET = 1;
var MAX_COINS = 9999999;
var RATE_PER_HOUR = 0.01;
var INTEREST_HOURS = 24;
var GIFT = 20;
var COLUMNS = 5;
var ROWS = 3;
var SYMBOLS = [
  { id: "cherry", name: "cherries", weight: 12, pays: 0.2 },
  { id: "lemon", name: "lemons", weight: 8, pays: 0.6 },
  { id: "clover", name: "clovers", weight: 4, pays: 2 },
  { id: "bell", name: "bells", weight: 3, pays: 5 },
  { id: "diamond", name: "diamonds", weight: 2, pays: 15 },
  { id: "seven", name: "sevens", weight: 1, pays: 100 }
];
var SYMBOL_IDS = SYMBOLS.map((symbol) => symbol.id);
var STOPS = SYMBOLS.reduce((sum, symbol) => sum + symbol.weight, 0);
var BY_ID = Object.fromEntries(SYMBOLS.map((symbol) => [symbol.id, symbol]));
var FULL_ROW = 10;
var LINES = (() => {
  const lines = [];
  for (let row = 0; row < ROWS; row++) for (let column = 0; column + 2 < COLUMNS; column++) lines.push([0, 1, 2].map((i) => [column + i, row]));
  for (let column = 0; column < COLUMNS; column++) lines.push([0, 1, 2].map((i) => [column, i]));
  for (let column = 0; column + 2 < COLUMNS; column++) {
    lines.push([0, 1, 2].map((i) => [column + i, i]));
    lines.push([0, 1, 2].map((i) => [column + i, 2 - i]));
  }
  return lines;
})();
var whole = (value, low, high) => Number.isFinite(value) && Math.floor(value) === value && value >= low && value <= high;
var number = (value, low, high) => typeof value === "number" && Number.isFinite(value) && value >= low && value <= high;
function createGame(now) {
  return { v: VERSION, rev: 0, coins: START_COINS, bet: BETS[0], savings: 0, interest: 0, interestAt: now, spins: 0, wins: 0, best: 0, updatedAt: now };
}
function restoreGame(raw, now) {
  if (typeof raw !== "object" || raw === null || raw.v !== VERSION && raw.v !== 1) return null;
  const ok = whole(raw.rev, 0, Number.MAX_SAFE_INTEGER) && whole(raw.coins, 0, MAX_COINS) && whole(raw.bet, MIN_BET, MAX_COINS) && whole(raw.savings, 0, MAX_COINS) && number(raw.interest, 0, MAX_COINS) && number(raw.interestAt, 0, Number.MAX_SAFE_INTEGER) && whole(raw.spins, 0, Number.MAX_SAFE_INTEGER) && whole(raw.wins, 0, Number.MAX_SAFE_INTEGER) && whole(raw.best, 0, Number.MAX_SAFE_INTEGER);
  if (!ok) return null;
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
  };
}
var interestCap = (savings) => savings * RATE_PER_HOUR * INTEREST_HOURS;
function settle(game, now) {
  const hours = Math.max(0, now - game.interestAt) / HOUR;
  const earned = game.interest + game.savings * RATE_PER_HOUR * hours;
  const interest = Math.min(earned, Math.max(game.interest, interestCap(game.savings)));
  return { ...game, interest, interestAt: Math.max(now, game.interestAt) };
}
function describe(game, now) {
  const settled = settle(game, now);
  const ready = Math.floor(settled.interest + 1e-9);
  const perHour = settled.savings * RATE_PER_HOUR;
  const full = settled.savings > 0 && settled.interest >= interestCap(settled.savings) - 1e-9;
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
  };
}
function symbolAt(roll) {
  let stop = Math.min(STOPS - 1, Math.max(0, Math.floor(roll * STOPS)));
  for (const symbol of SYMBOLS) {
    if (stop < symbol.weight) return symbol.id;
    stop -= symbol.weight;
  }
  return SYMBOLS[0].id;
}
var linePay = (id, bet) => Math.round(BY_ID[id].pays * bet);
function score(grid, bet) {
  const hits = [];
  for (const cells of LINES) {
    const symbol = grid[cells[0][0]][cells[0][1]];
    if (cells.every(([column, row]) => grid[column][row] === symbol)) hits.push({ cells, full: false, pay: linePay(symbol, bet), symbol });
  }
  for (let row = 0; row < ROWS; row++) {
    const symbol = grid[0][row];
    if (grid.every((column) => column[row] === symbol)) hits.push({ cells: grid.map((_, column) => [column, row]), full: true, pay: FULL_ROW * linePay(symbol, bet), symbol });
  }
  return hits;
}
var amountOf = (value, most) => {
  if (value === "all") return most;
  return whole(value, 1, MAX_COINS) ? Math.min(value, most) : 0;
};
var coins = (count) => `${count} ${count === 1 ? "coin" : "coins"}`;
function act(game, action, now, options = {}) {
  const from = settle(game, now);
  const fail = (message) => ({ game, done: false, message, coins: 0 });
  const done = (next, message, change, extra = {}) => ({ game: { ...next, rev: from.rev + 1, updatedAt: now }, done: true, message, coins: change, ...extra });
  if (action === "bet") {
    if (options.bet !== void 0 && !whole(options.bet, MIN_BET, MAX_COINS)) return fail("Bet a whole number of coins, 1 or more.");
    const bet = options.bet ?? BETS.find((step) => step > from.bet) ?? BETS[0];
    return done({ ...from, bet }, `Bet ${coins(bet)} a spin.`, 0);
  }
  if (action === "deposit") {
    const amount = amountOf(options.amount, Math.min(from.coins, MAX_COINS - from.savings));
    if (!amount) return fail(from.coins ? "Choose how much to save." : "There are no coins to save.");
    return done({ ...from, coins: from.coins - amount, savings: from.savings + amount }, `Saved ${coins(amount)}. They earn 1% an hour.`, -amount);
  }
  if (action === "withdraw") {
    const amount = amountOf(options.amount, Math.min(from.savings, MAX_COINS - from.coins));
    if (!amount) return fail(from.savings ? "Choose how much to take out." : "The piggy bank is empty.");
    return done({ ...from, coins: from.coins + amount, savings: from.savings - amount }, `Took out ${coins(amount)}.`, amount);
  }
  if (action === "collect") {
    const amount = Math.min(Math.floor(from.interest + 1e-9), MAX_COINS - from.coins);
    if (amount < 1) return fail(from.savings ? "No interest yet. It adds up every hour." : "Save some coins first, and they will earn interest.");
    return done({ ...from, coins: from.coins + amount, interest: Math.max(0, from.interest - amount) }, `Collected ${coins(amount)} of interest.`, amount);
  }
  if (action === "spin") {
    let start = from;
    let gift = 0;
    if (start.coins < start.bet) {
      const broke = start.coins < MIN_BET && start.savings === 0 && Math.floor(start.interest + 1e-9) === 0;
      if (!broke) {
        if (start.coins >= MIN_BET) return fail(`Not enough for a ${start.bet} coin bet. Lower the bet.`);
        return fail(start.savings ? "Out of coins. Take some from the piggy bank." : "Out of coins. Collect your interest.");
      }
      gift = GIFT;
      start = { ...start, coins: start.coins + GIFT, bet: BETS[0] };
    }
    const rolls2 = options.rolls ?? [];
    if (rolls2.length !== COLUMNS * ROWS || !rolls2.every((roll) => number(roll, 0, 1) && roll < 1)) return fail("The reels are stuck.");
    const grid = Array.from({ length: COLUMNS }, (_, column) => Array.from({ length: ROWS }, (_2, row) => symbolAt(rolls2[column * ROWS + row])));
    const lines = score(grid, start.bet);
    const jackpot = lines.some((line) => line.symbol === "seven");
    const paid = lines.reduce((sum, line) => sum + line.pay, 0);
    const win = Math.min(paid, MAX_COINS - (start.coins - start.bet));
    const kind = jackpot ? "jackpot" : win >= 5 * start.bet ? "big" : win >= start.bet ? "win" : win > 0 ? "small" : "miss";
    const count = lines.filter((line) => !line.full).length;
    const best = lines.reduce((top, line) => !top || line.pay > top.pay ? line : top, null);
    const what = count === 1 ? `Three ${BY_ID[best.symbol].name}` : `${count} lines`;
    const message = jackpot ? `Jackpot! Sevens pay ${coins(win)}.` : lines.some((line) => line.full) ? `A whole row of ${BY_ID[best.symbol].name}! ${coins(win)}.` : win > 0 ? `${what}. You win ${coins(win)}.` : gift ? `Nothing. The machine spotted you ${coins(gift)}.` : "Nothing this time.";
    const next = {
      ...start,
      coins: start.coins - start.bet + win,
      spins: start.spins + 1,
      wins: start.wins + (win > start.bet ? 1 : 0),
      best: win > start.bet ? Math.max(start.best, win) : start.best
    };
    return done(next, message, next.coins - from.coins, { bet: start.bet, gift, grid, kind, lines, win });
  }
  return fail("The machine does not know that one.");
}
function summarize(view) {
  const parts = [coins(view.coins)];
  if (view.savings) parts.push(`${view.savings} saved`);
  if (view.interest) parts.push(`${view.interest} interest ready`);
  return parts.join(", ");
}

// src/overlay.js
var WIDTH = 250;
var HEIGHT = 268;
var MACHINE_LEFT = WIDTH - MACHINE.width - 2;
var MACHINE_TOP = 30;
var TOP_LIMIT = 40;
var BOTTOM_LIMIT = 12;
var DEFAULT_POSITION = { right: 12, bottom: 92 };
var DRAG_START = 5;
var MESSAGE_MS = 3200;
var CELL = 22;
var START_SCREEN = [
  ["cherry", "seven", "lemon"],
  ["bell", "seven", "clover"],
  ["diamond", "seven", "cherry"],
  ["clover", "seven", "bell"],
  ["lemon", "seven", "diamond"]
];
var PULL_COMMIT = 0.62;
var TRAVEL = MACHINE.knob.pulled - MACHINE.knob.rest;
var FONT = "'Bahnschrift Condensed','Bahnschrift','DIN Condensed','Arial Narrow','Roboto Condensed',Impact,sans-serif";
var GLOW = "rgba(255,106,26,.45)";
var CSS = `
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
`;
var make = (tag, className, html) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (html) node.innerHTML = html;
  if (tag === "button") node.type = "button";
  return node;
};
var calm = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
var randomSymbol = () => SYMBOL_IDS[Math.floor(Math.random() * SYMBOL_IDS.length)];
var cell = (id) => `<div class="hs-cell">${drawSymbol(id)}</div>`;
function createOverlay({ ctx, position, sounds, onAction, onMoved, onMuted }) {
  const style = make("style");
  style.textContent = CSS;
  const box2 = make("div", "hs-box");
  box2.dataset.hermesSlots = "box";
  const message = make("div", "hs-message");
  message.setAttribute("role", "status");
  const machine = make("div", "hs-machine", drawMachine());
  const pot = make("div", "hs-pot");
  const reelBox = make("div", "hs-reels");
  const reels = Array.from({ length: COLUMNS }, () => {
    const reel = make("div", "hs-reel");
    const strip = make("div", "hs-strip");
    reel.append(strip);
    reelBox.append(reel);
    return { cells: [], reel, strip, symbols: [] };
  });
  const fill = (entry, symbols) => {
    entry.symbols = symbols;
    entry.strip.innerHTML = symbols.map(cell).join("");
    entry.cells = [...entry.strip.children];
  };
  reels.forEach((entry, i) => fill(entry, START_SCREEN[i]));
  const leverHolder = make("div", "", drawLever());
  const lever = {
    armIn: leverHolder.querySelector(".hs-arm-in"),
    armOut: leverHolder.querySelector(".hs-arm-out"),
    knob: leverHolder.querySelector(".hs-knob"),
    svg: leverHolder.firstElementChild
  };
  const body = make("button", "hs-body");
  body.dataset.hermesSlots = "machine";
  const pull = make("button", "hs-pull");
  pull.dataset.hermesSlots = "lever";
  pull.setAttribute("aria-label", "Pull the lever");
  pull.title = "Drag the lever down and let go";
  machine.append(pot, reelBox, lever.svg, body, pull);
  const pig = make("button", "hs-pig");
  pig.dataset.hermesSlots = "pig";
  pig.setAttribute("aria-haspopup", "dialog");
  pig.setAttribute("aria-expanded", "false");
  const pigArt = make("div", "hs-pig-art", PIG);
  const badge = make("div", "hs-badge");
  badge.hidden = true;
  pigArt.append(badge);
  const saved = make("div", "hs-pill hs-saved");
  pig.append(pigArt, saved);
  const row = make("div", "hs-row");
  const wallet = make("div", "hs-pill hs-wallet");
  wallet.dataset.hermesSlots = "wallet";
  const walletText = make("span");
  wallet.innerHTML = COIN;
  wallet.append(walletText);
  const bet = make("button", "hs-pill hs-bet");
  bet.dataset.hermesSlots = "bet";
  row.append(wallet, bet);
  const panel = make("div", "hs-panel");
  panel.dataset.hermesSlots = "bank";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Piggy bank");
  const panelSaved = make("span");
  const head = make("div", "hs-head", "<span>Piggy bank</span>");
  head.append(panelSaved);
  const interestLabel = make("div", "hs-line-label");
  const collect = make("button", "hs-btn hs-go");
  collect.dataset.hermesSlots = "collect";
  collect.textContent = "Collect";
  const interestLine = make("div", "hs-line");
  interestLine.append(interestLabel, collect);
  const amountButtons = [];
  const amountLine = (action, title) => {
    const line = make("div", "hs-line");
    const label = make("div", "hs-line-label");
    label.textContent = title;
    line.append(label);
    for (const amount of [10, 50, "all"]) {
      const button = make("button", "hs-btn");
      button.dataset.hermesSlots = `${action}-${amount}`;
      button.textContent = amount === "all" ? "All" : String(amount);
      button.setAttribute("aria-label", `${title} ${amount === "all" ? "everything" : `${amount} coins`}`);
      button.addEventListener("click", () => bank(action, { amount }));
      amountButtons.push({ action, amount, button });
      line.append(button);
    }
    return line;
  };
  const saveLine = amountLine("deposit", "Save");
  const takeLine = amountLine("withdraw", "Take out");
  const betLine = make("div", "hs-line");
  const betLabel = make("div", "hs-line-label");
  betLabel.textContent = "Bet";
  const betInput = make("input", "hs-input");
  betInput.type = "text";
  betInput.inputMode = "numeric";
  betInput.dataset.hermesSlots = "bet-input";
  betInput.setAttribute("aria-label", "Bet, in coins");
  const setBet = (amount) => {
    if (spinning) return;
    sounds.warm();
    const result = call("bet", { bet: amount });
    note.textContent = result.message ?? "";
    sounds.play(result.done ? "bet" : "nope", { volume: 0.6 });
    update();
  };
  const betButton = (id, text, label, amount) => {
    const button = make("button", "hs-btn");
    button.dataset.hermesSlots = id;
    button.textContent = text;
    button.setAttribute("aria-label", label);
    button.addEventListener("click", () => setBet(amount()));
    return button;
  };
  betInput.addEventListener("change", () => setBet(Number(betInput.value.trim())));
  betInput.addEventListener("keydown", (event) => {
    event.stopPropagation();
    if (event.key === "Enter") betInput.blur();
  });
  betLine.append(
    betLabel,
    betButton("bet-less", "\u22125", "Bet 5 coins less", () => Math.max(1, game.bet - 5)),
    betInput,
    betButton("bet-more", "+5", "Bet 5 coins more", () => game.bet + 5),
    betButton("bet-max", "Max", "Bet every coin in the wallet", () => Math.max(1, game.coins))
  );
  const pays = make("div", "hs-pays");
  const payRows = [...SYMBOLS].reverse().map((symbol) => {
    const pay = make("div", "hs-pay", drawSymbol(symbol.id, 20).repeat(3));
    const amount = make("span");
    pay.append(amount);
    pays.append(pay);
    return { amount, pay, symbol };
  });
  const note = make("div", "hs-note");
  note.setAttribute("role", "status");
  const PAIRS = "Three in a line pays: across, down or diagonal. A whole row pays 10 times more.";
  const foot = make("div", "hs-foot");
  const stats = make("span");
  const mute = make("button", "hs-btn");
  mute.dataset.hermesSlots = "sound";
  foot.append(stats, mute);
  panel.append(head, interestLine, saveLine, takeLine, betLine, pays, note, foot);
  let current = { ...DEFAULT_POSITION, ...position };
  let game = { bet: 5, coins: 0, interest: 0, perHour: 0, savings: 0, spins: 0, best: 0 };
  const SIGN = "SLOT PET";
  let stopSign = null;
  const setSign = (text, ms = 0) => {
    stopSign?.();
    stopSign = null;
    pot.textContent = text;
    if (ms) stopSign = ctx.setTimeout(() => setSign(SIGN), ms);
  };
  let shown = null;
  let spinning = false;
  let acting = false;
  let stopMessage = null;
  let stopMood = null;
  let stopCount = null;
  let stopLights = null;
  let leverAt = 0;
  let leverFrame = 0;
  const call = (action, options) => {
    acting = true;
    try {
      return onAction(action, options) ?? {};
    } finally {
      acting = false;
    }
  };
  const place = () => {
    const x = window.innerWidth - WIDTH - current.right;
    const y = window.innerHeight - HEIGHT - current.bottom;
    box2.style.left = `${Math.min(Math.max(0, x), Math.max(0, window.innerWidth - WIDTH))}px`;
    box2.style.top = `${Math.min(Math.max(TOP_LIMIT, y), Math.max(TOP_LIMIT, window.innerHeight - HEIGHT - BOTTOM_LIMIT))}px`;
    placePanel();
  };
  function placePanel() {
    const tall = panel.offsetHeight || 330;
    const top = box2.offsetTop;
    const left = box2.offsetLeft;
    panel.style.left = panel.style.right = panel.style.top = panel.style.bottom = "auto";
    if (top - tall - 8 >= 0) {
      panel.style.right = "0px";
      panel.style.bottom = `${HEIGHT + 4}px`;
    } else if (left - 266 >= 0) {
      panel.style.right = `${WIDTH + 4}px`;
      panel.style.top = `${Math.min(0, window.innerHeight - 8 - tall - top)}px`;
    } else if (left + WIDTH + 266 <= window.innerWidth) {
      panel.style.left = `${WIDTH + 4}px`;
      panel.style.top = `${Math.min(0, window.innerHeight - 8 - tall - top)}px`;
    } else {
      panel.style.right = "0px";
      panel.style.top = `${8 - top}px`;
    }
  }
  const hideMessage = () => {
    stopMessage?.();
    stopMessage = null;
    message.classList.remove("hs-show");
  };
  const say = (text, ms = MESSAGE_MS, loud = false) => {
    hideMessage();
    if (!text) return;
    message.textContent = text;
    message.classList.toggle("hs-loud", loud);
    message.classList.add("hs-show");
    const half = message.offsetWidth / 2 + 6;
    const middle = MACHINE_LEFT + 72;
    message.style.left = `${Math.max(half - box2.offsetLeft, Math.min(middle, window.innerWidth - half - box2.offsetLeft))}px`;
    stopMessage = ctx.setTimeout(hideMessage, ms);
  };
  const pulse = (node, name, ms = 600) => {
    node.classList.remove(name);
    void node.offsetWidth;
    node.classList.add(name);
    ctx.setTimeout(() => node.classList.remove(name), ms);
  };
  const setMood = (mood, ms = 0) => {
    stopMood?.();
    stopMood = null;
    if (mood) machine.dataset.mood = mood;
    else delete machine.dataset.mood;
    machine.style.setProperty("--hs-lx", "0px");
    machine.style.setProperty("--hs-ly", mood === "sad" ? "2.5px" : "0px");
    if (mood && ms) stopMood = ctx.setTimeout(() => setMood(""), ms);
  };
  const setLights = (lights, ms = 0) => {
    stopLights?.();
    stopLights = null;
    if (lights) machine.dataset.lights = lights;
    else delete machine.dataset.lights;
    if (lights && ms) stopLights = ctx.setTimeout(() => setLights(""), ms);
  };
  const centerOf = (node) => {
    const a = node.getBoundingClientRect();
    const b = box2.getBoundingClientRect();
    return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 };
  };
  const trayPoint = () => ({ x: MACHINE_LEFT + MACHINE.tray.x, y: MACHINE_TOP + MACHINE.tray.y });
  const throwCoins = (from, to, count, gap = 55) => {
    if (calm() || typeof box2.animate !== "function") return;
    for (let i = 0; i < count; i++) {
      const coin = make("div", "hs-coin", COIN);
      const side = (Math.random() - 0.5) * 44;
      const lift = 16 + Math.random() * 26;
      const mid = { x: (from.x + to.x) / 2 + side, y: Math.min(from.y, to.y) - lift };
      coin.style.opacity = "0";
      box2.append(coin);
      const flight = coin.animate(
        [
          { opacity: 1, transform: `translate(${from.x}px,${from.y}px) scale(.6)`, easing: "ease-out" },
          { opacity: 1, transform: `translate(${mid.x}px,${mid.y}px) scale(1.1) rotate(${side * 4}deg)`, easing: "ease-in", offset: 0.45 },
          { opacity: 1, transform: `translate(${to.x}px,${to.y}px) scale(.8) rotate(${side * 8}deg)` }
        ],
        { delay: i * gap, duration: 620 + Math.random() * 180, fill: "backwards" }
      );
      flight.onfinish = flight.oncancel = () => coin.remove();
    }
  };
  const float = (text, at) => {
    const node = make("div", "hs-float");
    node.textContent = text;
    node.style.left = `${at.x}px`;
    node.style.top = `${at.y}px`;
    box2.append(node);
    ctx.setTimeout(() => node.remove(), 1700);
  };
  const showWallet = (value) => {
    shown = value;
    walletText.textContent = String(value);
  };
  const countTo = (target, ms = 700) => {
    stopCount?.();
    stopCount = null;
    if (shown === null || shown === target || calm()) {
      showWallet(target);
      return;
    }
    const from = shown;
    const steps = Math.min(14, Math.abs(target - from));
    let step = 0;
    const next = () => {
      step += 1;
      showWallet(step >= steps ? target : Math.round(from + (target - from) * step / steps));
      if (target > from) sounds.play("count", { rate: 0.9 + step / steps * 0.5, volume: 0.5 });
      stopCount = step >= steps ? null : ctx.setTimeout(next, ms / steps);
    };
    next();
    pulse(wallet, "hs-paid");
  };
  const drawLeverAt = (amount) => {
    leverAt = amount;
    const shape = leverShape(Math.max(0, Math.min(1, amount)));
    for (const arm of [lever.armOut, lever.armIn]) {
      arm.setAttribute("x1", shape.x0);
      arm.setAttribute("y1", shape.y0);
      arm.setAttribute("x2", shape.x);
      arm.setAttribute("y2", shape.y);
    }
    lever.knob.setAttribute("transform", `translate(${shape.x} ${shape.y})${shape.r > 9.6 ? " scale(1.2)" : ""}`);
  };
  const moveLever = (target, ms, spring, then) => {
    cancelAnimationFrame(leverFrame);
    if (calm()) {
      drawLeverAt(target);
      then?.();
      return;
    }
    const from = leverAt;
    const start = performance.now();
    const frame = (time) => {
      const k = Math.min(1, (time - start) / ms);
      const eased = spring ? 1 - Math.exp(-5.5 * k) * Math.cos(11 * k) * (1 - k) : k * k * (3 - 2 * k);
      drawLeverAt(from + (target - from) * eased);
      if (k < 1) leverFrame = requestAnimationFrame(frame);
      else then?.();
    };
    leverFrame = requestAnimationFrame(frame);
  };
  const letGo = () => {
    sounds.play("release", { volume: 0.5 });
    moveLever(0, 520, true);
  };
  const refuse = (text) => {
    sounds.play("nope", { volume: 0.6 });
    pulse(machine, "hs-no");
    say(text);
  };
  const celebrate = (result) => {
    const to = centerOf(wallet);
    const from = trayPoint();
    const top = { x: MACHINE_LEFT - 22, y: MACHINE_TOP + 110 };
    if (result.kind === "jackpot") {
      setMood("jackpot", 4200);
      setLights("flash", 4200);
      pulse(machine, "hs-party", 2700);
      for (const delay of [0, 420, 840]) sounds.play("bell", { delay, volume: 0.7 });
      for (const delay of [250, 800, 1350, 1900]) sounds.play("coins", { delay, volume: 0.8 });
      throwCoins(from, to, 26, 70);
      float(`+${result.win}`, top);
      ctx.setTimeout(() => countTo(game.coins, 2e3), 500);
    } else if (result.kind === "big") {
      setMood("happy", 2600);
      setLights("flash", 2400);
      pulse(machine, "hs-party", 1100);
      sounds.play("bell", { volume: 0.5 });
      for (const delay of [200, 700]) sounds.play("coins", { delay, volume: 0.8 });
      throwCoins(from, to, 12);
      float(`+${result.win}`, top);
      ctx.setTimeout(() => countTo(game.coins, 1e3), 450);
    } else if (result.kind === "win") {
      setMood("happy", 1800);
      setLights("flash", 1300);
      sounds.play("pair", { volume: 0.8 });
      sounds.play("coins", { delay: 150, volume: 0.7 });
      throwCoins(from, to, 6);
      float(`+${result.win}`, top);
      ctx.setTimeout(() => countTo(game.coins), 400);
    } else if (result.kind === "small") {
      setMood("");
      sounds.play("pair", { volume: 0.8 });
      throwCoins(from, to, 2);
      float(`+${result.win}`, top);
      ctx.setTimeout(() => countTo(game.coins, 250), 350);
    } else {
      setMood("sad", 1300);
      sounds.play("lose", { volume: 0.55 });
      countTo(game.coins);
    }
    if (result.gift && result.kind === "miss") sounds.play("coins", { delay: 350, volume: 0.6 });
    for (const line of result.lines) for (const [column, row2] of line.cells) pulse(reels[column].cells[row2], "hs-hit", 1900);
    setSign(result.kind === "jackpot" ? "JACKPOT" : result.win ? `WIN ${result.win}` : "NO LUCK", result.kind === "jackpot" ? 5200 : MESSAGE_MS);
    say(result.message, result.kind === "jackpot" ? 5200 : MESSAGE_MS, result.kind === "jackpot" || result.kind === "big");
  };
  const roll = (result) => {
    spinning = true;
    hideMessage();
    setMood("spin");
    setLights("chase");
    setSign("GOOD LUCK");
    showWallet(result.view.coins - result.win);
    pulse(wallet, "hs-paid");
    if (result.gift) float(`+${result.gift}`, centerOf(wallet));
    const quick = calm() || typeof reels[0].strip.animate !== "function";
    const times = reels.map((_, i) => quick ? 100 + i * 40 : 800 + i * 330);
    let ticking = !quick;
    const tick = () => {
      if (!ticking) return;
      sounds.play("tick", { rate: 0.95 + Math.random() * 0.2, volume: 0.32 });
      ctx.setTimeout(tick, 68);
    };
    tick();
    reels.forEach((entry, i) => {
      const extra = Math.round(times[i] / 40);
      fill(entry, [...entry.symbols, ...Array.from({ length: extra }, randomSymbol), ...result.grid[i]]);
      const run = quick ? null : entry.strip.animate([{ transform: "translateY(0)" }, { transform: `translateY(${-(entry.symbols.length - ROWS) * CELL}px)` }], {
        duration: times[i],
        easing: "cubic-bezier(.3,.34,.5,1)",
        fill: "forwards"
      });
      ctx.setTimeout(() => {
        run?.cancel();
        fill(entry, result.grid[i]);
        pulse(entry.reel, "hs-land", 300);
        pulse(machine, "hs-thump", 300);
        sounds.play(`stop${i % 3 + 1}`, { rate: 1 - i * 0.04, volume: 0.75 });
        if (i === reels.length - 1) {
          ticking = false;
          ctx.setTimeout(() => {
            spinning = false;
            setLights("");
            celebrate(result);
            update();
          }, 140);
        }
      }, times[i]);
    });
  };
  const spin = () => {
    if (spinning) return false;
    sounds.warm();
    const result = call("spin");
    if (!result.done) {
      refuse(result.message ?? "The reels are stuck.");
      return false;
    }
    roll(result);
    return true;
  };
  const pullForMe = () => {
    if (spinning) return;
    sounds.warm();
    moveLever(1, 170, false, () => {
      sounds.play("lever", { volume: 0.8 });
      spin();
      letGo();
    });
  };
  let grab = null;
  pull.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    sounds.warm();
    cancelAnimationFrame(leverFrame);
    pull.setPointerCapture(event.pointerId);
    grab = { from: leverAt, moved: false, notch: 0, y: event.clientY };
    machine.style.setProperty("--hs-lx", "2.5px");
  });
  pull.addEventListener("pointermove", (event) => {
    if (!grab) return;
    const dy = event.clientY - grab.y;
    if (Math.abs(dy) >= 3) grab.moved = true;
    const amount = Math.max(0, Math.min(1, grab.from + dy / TRAVEL));
    const notch = Math.floor(amount * 5);
    if (notch !== grab.notch) {
      grab.notch = notch;
      sounds.play("notch", { rate: 0.8 + notch * 0.08, volume: 0.6 });
    }
    drawLeverAt(amount);
    machine.style.setProperty("--hs-ly", `${-2 + amount * 5}px`);
  });
  const drop = () => {
    const held = grab;
    grab = null;
    if (!held) return;
    machine.style.setProperty("--hs-lx", "0px");
    machine.style.setProperty("--hs-ly", "0px");
    if (!held.moved) {
      pullForMe();
    } else if (leverAt >= PULL_COMMIT) {
      if (spinning) {
        letGo();
      } else {
        sounds.play("lever", { volume: 0.8 });
        spin();
        letGo();
      }
    } else {
      letGo();
      if (leverAt > 0.08 && !spinning) say("Pull it all the way down.", 1800);
    }
  };
  pull.addEventListener("pointerup", drop);
  pull.addEventListener("pointercancel", () => {
    grab = null;
    letGo();
  });
  pull.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    pullForMe();
  });
  let drag = null;
  body.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    body.setPointerCapture(event.pointerId);
    drag = { moved: false, x: event.clientX, y: event.clientY, left: box2.offsetLeft, top: box2.offsetTop };
  });
  body.addEventListener("pointermove", (event) => {
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < DRAG_START) return;
    drag.moved = true;
    current = { bottom: window.innerHeight - HEIGHT - (drag.top + dy), right: window.innerWidth - WIDTH - (drag.left + dx) };
    place();
  });
  body.addEventListener("pointerup", () => {
    const finished = drag;
    drag = null;
    if (finished?.moved) {
      current = { bottom: window.innerHeight - HEIGHT - box2.offsetTop, right: window.innerWidth - WIDTH - box2.offsetLeft };
      onMoved(current);
    } else if (finished) {
      pullForMe();
    }
  });
  body.addEventListener("pointercancel", () => {
    drag = null;
  });
  body.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    pullForMe();
  });
  bet.addEventListener("click", () => {
    if (spinning) return;
    sounds.warm();
    const result = call("bet");
    if (!result.done) return;
    sounds.play("bet", { rate: 0.85 + Math.max(0, BETS.indexOf(result.view.bet)) * 0.12, volume: 0.6 });
    pulse(bet, "hs-paid");
    update();
  });
  const isBanking = () => box2.classList.contains("hs-banking");
  function toggleBank(open) {
    if (open === isBanking()) return;
    if (open) {
      note.textContent = PAIRS;
      update();
    }
    box2.classList.toggle("hs-banking", open);
    pig.setAttribute("aria-expanded", String(open));
    sounds.play("click", { volume: 0.5 });
    if (open) {
      placePanel();
      collect.focus({ preventScroll: true });
    }
  }
  function bank(action, options) {
    sounds.warm();
    const result = call(action, options);
    note.textContent = result.message ?? "";
    if (!result.done) {
      sounds.play("nope", { volume: 0.5 });
      return result;
    }
    const pigAt = centerOf(pigArt);
    const walletAt = centerOf(wallet);
    const moved = Math.abs(result.coins);
    if (action === "deposit") {
      sounds.play("deposit", { volume: 0.8 });
      throwCoins(walletAt, { x: pigAt.x, y: pigAt.y - 14 }, Math.min(8, Math.ceil(moved / 10)), 60);
      ctx.setTimeout(() => pulse(pig, "hs-fed"), 420);
    } else if (action === "withdraw") {
      sounds.play("withdraw", { volume: 0.9 });
      throwCoins(pigAt, walletAt, Math.min(8, Math.ceil(moved / 10)), 60);
    } else {
      sounds.play("pair", { volume: 0.8 });
      sounds.play("coins", { delay: 220, volume: 0.6 });
      throwCoins(pigAt, walletAt, Math.min(10, moved + 2), 60);
      float(`+${moved}`, { x: pigAt.x, y: pigAt.y - 34 });
    }
    update();
    if (!spinning) countTo(game.coins, 450);
    return result;
  }
  pig.addEventListener("click", () => {
    sounds.warm();
    toggleBank(!isBanking());
  });
  collect.addEventListener("click", () => bank("collect"));
  const toggleSound = () => {
    const muted = !sounds.muted;
    sounds.setMuted(muted);
    onMuted(muted);
    if (!muted) sounds.play("click");
    update();
    return muted;
  };
  mute.addEventListener("click", toggleSound);
  panel.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    toggleBank(false);
    pig.focus({ preventScroll: true });
  });
  const rate = (perHour) => (perHour >= 10 ? Math.round(perHour) : perHour >= 1 ? perHour.toFixed(1) : perHour.toFixed(2)).toString();
  function update() {
    if (!spinning && !acting) {
      if (shown === null) showWallet(game.coins);
    }
    wallet.title = `${game.coins} coins in your wallet`;
    wallet.setAttribute("aria-label", wallet.title);
    bet.textContent = `BET ${game.bet}`;
    if (document.activeElement !== betInput) betInput.value = String(game.bet);
    bet.title = `Each spin costs ${game.bet} coins. Click to change`;
    bet.setAttribute("aria-label", bet.title);
    saved.innerHTML = `${COIN}<span>${game.savings}</span>`;
    badge.hidden = game.interest < 1;
    badge.textContent = `+${game.interest}`;
    pig.classList.toggle("hs-ready", game.interest >= 1);
    const pigLabel = `Piggy bank: ${game.savings} saved${game.interest ? `, ${game.interest} interest ready` : ""}. Open`;
    pig.title = pigLabel;
    pig.setAttribute("aria-label", pigLabel);
    body.title = `Click to spin for ${game.bet} coins. Drag to move`;
    body.setAttribute("aria-label", `Slot machine. Spin for ${game.bet} coins`);
    panelSaved.innerHTML = `${COIN}<span>${game.savings} saved</span>`;
    const earning = game.savings ? game.interestFull ? "Full. Collect it to earn more." : `Earning ${rate(game.perHour)} an hour.` : `Saved coins earn ${RATE_PER_HOUR * 100}% an hour.`;
    for (const { amount, pay, symbol } of payRows) {
      const coins2 = linePay(symbol.id, game.bet);
      amount.textContent = String(coins2);
      pay.title = `Three ${symbol.name} in a line pay ${coins2} coins at this bet`;
    }
    interestLabel.innerHTML = `Interest: ${game.interest}<span class="hs-small"></span>`;
    interestLabel.lastElementChild.textContent = `${earning} Holds up to ${INTEREST_HOURS} hours.`;
    collect.setAttribute("aria-disabled", String(game.interest < 1));
    for (const { action, amount, button } of amountButtons) {
      const have = action === "deposit" ? game.coins : game.savings;
      button.setAttribute("aria-disabled", String(amount === "all" ? have < 1 : have < amount));
    }
    stats.textContent = `${game.spins} spins \xB7 best win ${game.best}`;
    mute.innerHTML = `${SPEAKER(!sounds.muted)}<span>${sounds.muted ? "Sound off" : "Sound on"}</span>`;
    mute.setAttribute("aria-pressed", String(!sounds.muted));
  }
  ctx.addEventListener(
    document,
    "pointerdown",
    (event) => {
      if (!box2.contains(event.target)) toggleBank(false);
    },
    true
  );
  ctx.addEventListener(window, "resize", place);
  box2.append(machine, pig, row, message, panel);
  document.body.append(style, box2);
  drawLeverAt(0);
  setSign(SIGN);
  place();
  ctx.onDispose(() => {
    cancelAnimationFrame(leverFrame);
    box2.remove();
    style.remove();
  });
  return {
    /** `view` is what `describe` returns. */
    render(view) {
      const before = game;
      game = view;
      update();
      if (!spinning && !acting && shown !== null && shown !== view.coins && before !== view) countTo(view.coins, 450);
    },
    say,
    setHidden(hidden) {
      if (hidden) toggleBank(false);
      box2.hidden = hidden;
      if (!hidden) place();
    },
    spin: pullForMe,
    toggleBank() {
      toggleBank(!isBanking());
    },
    /** Switches the sound on or off and returns whether it is now muted. */
    toggleSound,
    /** Runs a piggy bank action with its sounds and coins, as if its button was pressed. */
    bank
  };
}

// src/sounds/bell.ogg
var bell_default = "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";

// src/sounds/bet.ogg
var bet_default = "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";

// src/sounds/click.ogg
var click_default = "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";

// src/sounds/coins.ogg
var coins_default = "T2dnUwACAAAAAAAAAACffgAAAAAAABu1ZzMBHgF2b3JiaXMAAAAAAkSsAAAAAAAAAPoAAAAAAAC4AU9nZ1MAAAAAAAAAAAAAn34AAAEAAADmZ5McEIX//////////////////8EDdm9yYmlzKwAAAFhpcGguT3JnIGxpYlZvcmJpcyBJIDIwMTIwMjAzIChPbW5pcHJlc2VudCkDAAAAGAAAAE1QM0dBSU5fVU5ETz0tMDA3LC0wMDcsThAAAABUSVRMRT1jaGlwc0dyYWIxFgAAAE1QM0dBSU5fTUlOTUFYPTE1MCwxNzMBBXZvcmJpcyFCQ1YBAAABABhjVClGmVLSSokZc5QxRplikkqJpYQWQkidcxRTqTnXnGusubUghBAaU1ApBZlSjlJpGWOQKQWZUhBLSSV0EjonnWMQW0nB1phri0G2HIQNmlJMKcSUUopCCBlTjCnFlFJKQgcldA465hxTjkooQbicc6u1lpZji6l0kkrnJGRMQkgphZJKB6VTTkJINZbWUikdc1JSakHoIIQQQrYghA2C0JBVAAABAMBAEBqyCgBQAAAQiqEYigKEhqwCADIAAASgKI7iKI4jOZJjSRYQGrIKAAACABAAAMBwFEmRFMmxJEvSLEvTRFFVfdU2VVX2dV3XdV3XdSA0ZBUAAAEAQEinmaUaIMIMZBgIDVkFACAAAABGKMIQA0JDVgEAAAEAAGIoOYgmtOZ8c46DZjloKsXmdHAi1eZJbirm5pxzzjknm3PGOOecc4pyZjFoJrTmnHMSg2YpaCa05pxznsTmQWuqtOacc8Y5p4NxRhjnnHOatOZBajbW5pxzFrSmOWouxeaccyLl5kltLtXmnHPOOeecc84555xzqhenc3BOOOecc6L25lpuQhfnnHM+Gad7c0I455xzzjnnnHPOOeecc4LQkFUAABAAAEEYNoZxpyBIn6OBGEWIacikB92jwyRoDHIKqUejo5FS6iCUVMZJKZ0gNGQVAAAIAAAhhBRSSCGFFFJIIYUUUoghhhhiyCmnnIIKKqmkoooyyiyzzDLLLLPMMuuws8467DDEEEMMrbQSS0211VhjrbnnnGsO0lpprbXWSimllFJKKQgNWQUAgAAAEAgZZJBBRiGFFFKIIaaccsopqKACQkNWAQCAAAACAAAAPMlzREd0REd0REd0REd0RMdzPEeUREmUREm0TMvUTE8VVdWVXVvWZd32bWEXdt33dd/3dePXhWFZlmVZlmVZlmVZlmVZlmVZgtCQVQAACAAAgBBCCCGFFFJIIaUYY8wx56CTUEIgNGQVAAAIACAAAADAURzFcSRHciTJkixJkzRLszzN0zxN9ERRFE3TVEVXdEXdtEXZlE3XdE3ZdFVZtV1Ztm3Z1m1flm3f933f933f933f933f93UdCA1ZBQBIAADoSI6kSIqkSI7jOJIkAaEhqwAAGQAAAQAoiqM4juNIkiRJlqRJnuVZomZqpmd6qqgCoSGrAABAAAABAAAAAAAomuIppuIpouI5oiNKomVaoqZqriibsuu6ruu6ruu6ruu6ruu6ruu6ruu6ruu6ruu6ruu6ruu6ruu6LhAasgoAkAAA0JEcyZEcSZEUSZEcyQFCQ1YBADIAAAIAcAzHkBTJsSxL0zzN0zxN9ERP9ExPFV3RBUJDVgEAgAAAAgAAAAAAMCTDUixHczRJlFRLtVRNtVRLFVVPVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNU3TNE0gNGQlABAFAAA6Sy3W2iuAlIJWg2gQZBBz75BTTmIQomLMQcxBdRBCab3HzDEGreZYMYSYxFgzhxSD0gKhISsEgNAMAIMkAZKmAZKmAQAAAAAAAIDkaYAmioAmigAAAAAAAAAgaRqgiSKgiSIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJKmAZ4pApooAgAAAAAAAIAmioBoqoComgAAAAAAAACgiSIgqiIgmioAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJKmAZooAp4oAgAAAAAAAIAmioComoAoqgAAAAAAAACgiSYgmiogqiYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAIAABwCAAAuh0JAVAUCcAIDBcSwLAAAcSdIsAABwJEvTAADA0jRRBAAAS9NEEQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAADAgAMAQIAJZaDQkJUAQBQAgEExPA1gWQDLAmgaQNMAngfwPIAoAgABAAAFDgAAATZoSiwOUGjISgAgCgDAoCiWZVmeB03TNFGEpmmaKELTNE8UoWmaJooQRc8zTXii55kmTFMUTROIomkKAAAocAAACLBBU2JxgEJDVgIAIQEABkexLE/zPM8TRdNUVWia54miKIqmaaoqNM3zRFEUTdM0VRWa5nmiKIqmqaqqCk3zPFEURdNUVVWF54miKJqmaaqq68LzRFEUTdM0VdV1IYqiaJqmqaqq67pAFE3TNFVVVV0XiKJpmqaquq4sA1E0TdNUVdeVZWCaqqqqquu6sgxQTVVVVdeVZYCquqrruq4sA1RVdV3XlWUZ4Lqu68qybNsAXNd1Zdm2BQAAHDgAAAQYQScZVRZhowkXHoBCQ1YEAFEAAIAxTCmmlGFMQighNIpJCCmETEpKqZVUQUglpVIqCKmkVEpGpaWUUsoglFJSKhWEVEoqpQAAsAMHALADC6HQkJUAQB4AAEGIUowxxpyUUinGnHNOSqkUY845J6VkjDHnnJNSMsaYc85JKR1zzjnnpJSMOeecc1JK55xzzjkppZTOOeeclFJKCJ1zTkoppXPOOScAAKjAAQAgwEaRzQlGggoNWQkApAIAGBzHsjRN0zxPFDVJ0jTP8zxRNE1NsjTN8zxPFE2T53meKIqiaaoqz/M8URRF01RVriuKpmmaqqqqZFkURdE0VVV1YZqmqaqq6rowTVFUVdV1Xciyaaqq68oybNs0VdV1ZRmoqqrKriwD11VV15VlAQDgCQ4AQAU2rI5wUjQWWGjISgAgAwCAIAQhpRRCSimElFIIKaUQEgAAMOAAABBgQhkoNGRFABAnAAAgJKWCTkoloZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWTUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUklJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJJKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZQKANCNcADQfTChDBQashIASAUAAIxRijEIqcVWIcSYcxJaa61CiDHnJLSUYs+YcxBKaS22njHHIJSSWou9lM5JSa21GHsqHaOSUksx9t5LKSWl2GLsvaeQQo4txth7zzGlFlursfdeY0qx1Rhj7733GGOrsdbee+8xtlZrjgUAYDY4AEAk2LA6wknRWGChISsBgJAAAMIYpRhjzDnnnHNOSskYc85BCCGEEEopGWPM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";

// src/sounds/count.ogg
var count_default = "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MUwpppRhTEIoITSKSQgphExKSqmVVEFIJaVSKgippFRKRqWllFLKIJRSUioVhFRKKqUAALADBwCwAwuh0JCVAEAeAABBiFKMMcaclFIpxpxzTkqpFGPOOSelZIwx55yTUjLGmHPOSSkdc84556SUjDnnnHNSSuecc845KaWUzjnnnJRSSgidc05KKaVzzjknAACowAEAIMBGkc0JRoIKDVkJAKQCABgcx7I0TdM8TxQ1SdI0z/M8UTRNTbI0zfM8TxRNk+d5niiKommqKs/zPFEURdNUVa4riqZpmqqqqmRZFEXRNFVVdWGapqmqquq6ME1RVFXVdV3IsmmqquvKMmzbNFXVdWUZqKqqyq4sA9dVVdeVZQEA4AkOAEAFNqyOcFI0FlhoyEoAIAMAgCAEIaUUQkophJRSCCmlEBIAADDgAAAQYEIZKDRkRQAQJwAAICSlgk5KJaGUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimlk1JKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllJJSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSSmllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUCgDQjXAA0H0woQwUGrISAEgFAACMUYoxCKnFViHEmHMSWmutQogx5yS0lGLPmHMQSmkttp4xxyCUklqLvZTOSUmttRh7Kh2jklJLMfbeSyklpdhi7L2nkEKOLcbYe88xpRZbq7H3XmNKsdUYY++99xhjq7HW3nvvMbZWa44FAGA2OABAJNiwOsJJ0VhgoSErAYCQAADCGKUYY8w555xzTkrJGHPOQQghhBBKKRlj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";

// src/sounds/deposit.ogg
var deposit_default = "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";

// src/sounds/lever.ogg
var lever_default = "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";

// src/sounds/lose.ogg
var lose_default = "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";

// src/sounds/nope.ogg
var nope_default = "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";

// src/sounds/notch.ogg
var notch_default = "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";

// src/sounds/pair.ogg
var pair_default = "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AIAxTCmmlGFMQighNIpJCCmETEpKqZVUQUglpVIqCKmkVEpGpaWUUsoglFJSKhWEVEoqpQAAsAMHALADC6HQkJUAQB4AAEGIUowxxpyUUinGnHNOSqkUY845J6VkjDHnnJNSMsaYc85JKR1zzjnnpJSMOeecc1JK55xzzjkppZTOOeeclFJKCJ1zTkoppXPOOScAAKjAAQAgwEaRzQlGggoNWQkApAIAGBzHsjRN0zxPFDVJ0jTP8zxRNE1NsjTN8zxPFE2T53meKIqiaaoqz/M8URRF01RVriuKpmmaqqqqZFkURdE0VVV1YZqmqaqq6rowTVFUVdV1Xciyaaqq68oybNs0VdV1ZRmoqqrKriwD11VV15VlAQDgCQ4AQAU2rI5wUjQWWGjISgAgAwCAIAQhpRRCSimElFIIKaUQEgAAMOAAABBgQhkoNGRFABAnAAAgJKWCTkoloZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWTUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUklJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJJKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZQKANCNcADQfTChDBQashIASAUAAIxRijEIqcVWIcSYcxJaa61CiDHnJLSUYs+YcxBKaS22njHHIJSSWou9lM5JSa21GHsqHaOSUksx9t5LKSWl2GLsvaeQQo4txth7zzGlFlursfdeY0qx1Rhj7733GGOrsdbee+8xtlZrjgUAYDY4AEAk2LA6wknRWGChISsBgJAAAMIYpRhjzDnnnHNOSskYc85BCCGEEEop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";

// src/sounds/release.ogg
var release_default = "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hJOiscBCQ1YCAHkAAJBSSjHGGGNMKaUYY4wxppRSjDHGmFNKKcYYY8w5pxRjjDHmnGOMMcYYc84xxhhjjDnnGGOMMcacc84xxhhjzjnnGGOMMeecc4wxxpgAAKACBwCAABtFNicYCSo0ZCUAEA4AABjDlHPOQSgllQohxiB0UEpKrVUIMQYhhFJSai1qzjkIIZSSUmvRc85BCKGUlFqLqoVQSiklpdZadC10UkpJqbUYo5QihJBSSq21GJ0TIYSSUmotxuacjKWk1FqMMTbnZCwlpdZijLE555xrrbUWY63NOedcaym2GGttzjmne2wx1lhrc845n1uLrcZaCwAweXAAgEqwcYaVpLPC0eBCQ1YCALkBAIxSjDHmnHPOOeecc85JpRhzzjkIIYQQQgghlEox5pxzEEIIIYQQQigZc845ByGEEEIIIYRQSumccxBCCCGEEEIIoZTSOecghBBCCCGEEEIppXPOQQghhBBCCCGEUkoIIYQQQgghhBBCCKWUUkIIIYQQQgghhBBKKaWEEEIIIYQQQgghlFJKCSGEEEIIIYQQQiillBJCCCGEEEIIJYRQSimllBBCCKGEEEIIoZRSSikhhFJKKSGEEEIppZRSQiihhBBCCCGUUkoppZQSQikhhBBCCKWUUkoppZRSQgghhBBKKaWUUkoppYRQQgghlFJKKaWUUkIoJYQSQiillFJKKaWEUEIIIYRQSimllFJKCSGEEkIIoQAAoAMHAIAAIyotxE4zrjwCRxQyTECFhqwEANICAABDrLXWWmuttdZaaw1S1lprrbXWWmuttUYpa6211lprrbXWWmuptdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lpLKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFIB2AUbDoDRE0YSUmcZVhpx4wkYIpBCQ1YCAGkBAIAxjDHmGHQQSkkppQoh5yCETkIqrcUWY4SQcxBCKCWl1mKLMXgOQgghlNJSbDHGWDwHIYQQUmotxhhjDLKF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";

// src/sounds/stop1.ogg
var stop1_default = "T2dnUwACAAAAAAAAAAC5VgAAAAAAAB/c6IMBHgF2b3JiaXMAAAAAAkSsAAAAAAAAAHECAAAAAAC4AU9nZ1MAAAAAAAAAAAAAuVYAAAEAAACyZmh9Epf/////////////////////kQN2b3JiaXMrAAAAWGlwaC5PcmcgbGliVm9yYmlzIEkgMjAxMjAyMDMgKE9tbmlwcmVzZW50KQIAAAANAAAAQVJUSVNUPUtlbm5leUcAAABDT01NRU5UUz1Tb3VuZCBnZW5lcmF0ZWQgYnkgR2FtZVN5bnRoIGZyb20gVHN1Z2kgKHd3dy50c3VnaS1zdHVkaW8uY29tKQEFdm9yYmlzKUJDVgEACAAAADFMIMWA0JBVAAAQAABgJCkOk2ZJKaWUoSh5mJRISSmllMUwiZiUicUYY4wxxhhjjDHGGGOMIDRkFQAABACAKAmOo+ZJas45ZxgnjnKgOWlOOKcgB4pR4DkJwvUmY26mtKZrbs4pJQgNWQUAAAIAQEghhRRSSCGFFGKIIYYYYoghhxxyyCGnnHIKKqigggoyyCCDTDLppJNOOumoo4466ii00EILLbTSSkwx1VZjrr0GXXxzzjnnnHPOOeecc84JQkNWAQAgAAAEQgYZZBBCCCGFFFKIKaaYcgoyyIDQkFUAACAAgAAAAABHkRRJsRTLsRzN0SRP8ixREzXRM0VTVE1VVVVVdV1XdmXXdnXXdn1ZmIVbuH1ZuIVb2IVd94VhGIZhGIZhGIZh+H3f933f930gNGQVACABAKAjOZbjKaIiGqLiOaIDhIasAgBkAAAEACAJkiIpkqNJpmZqrmmbtmirtm3LsizLsgyEhqwCAAABAAQAAAAAAKBpmqZpmqZpmqZpmqZpmqZpmqZpmmZZlmVZlmVZlmVZlmVZlmVZlmVZlmVZlmVZlmVZlmVZlmVZlmVZQGjIKgBAAgBAx3Ecx3EkRVIkx3IsBwgNWQUAyAAACABAUizFcjRHczTHczzHczxHdETJlEzN9EwPCA1ZBQAAAgAIAAAAAABAMRzFcRzJ0SRPUi3TcjVXcz3Xc03XdV1XVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVYHQkFUAAAQAACGdZpZqgAgzkGEgNGQVAIAAAAAYoQhDDAgNWQUAAAQAAIih5CCa0JrzzTkOmuWgqRSb08GJVJsnuamYm3POOeecbM4Z45xzzinKmcWgmdCac85JDJqloJnQmnPOeRKbB62p0ppzzhnnnA7GGWGcc85p0poHqdlYm3POWdCa5qi5FJtzzomUmye1uVSbc84555xzzjnnnHPOqV6czsE54Zxzzonam2u5CV2cc875ZJzuzQnhnHPOOeecc84555xzzglCQ1YBAEAAAARh2BjGnYIgfY4GYhQhpiGTHnSPDpOgMcgppB6NjkZKqYNQUhknpXSC0JBVAAAgAACEEFJIIYUUUkghhRRSSCGGGGKIIaeccgoqqKSSiirKKLPMMssss8wyy6zDzjrrsMMQQwwxtNJKLDXVVmONteaec645SGultdZaK6WUUkoppSA0ZBUAAAIAQCBkkEEGGYUUUkghhphyyimnoIIKCA1ZBQAAAgAIAAAA8CTPER3RER3RER3RER3RER3P8RxREiVREiXRMi1TMz1VVFVXdm1Zl3Xbt4Vd2HXf133f141fF4ZlWZZlWZZlWZZlWZZlWZZlCUJDVgEAIAAAAEIIIYQUUkghhZRijDHHnINOQgmB0JBVAAAgAIAAAAAAR3EUx5EcyZEkS7IkTdIszfI0T/M00RNFUTRNUxVd0RV10xZlUzZd0zVl01Vl1XZl2bZlW7d9WbZ93/d93/d93/d93/d939d1IDRkFQAgAQCgIzmSIimSIjmO40iSBISGrAIAZAAABACgKI7iOI4jSZIkWZImeZZniZqpmZ7pqaIKhIasAgAAAQAEAAAAAACgaIqnmIqniIrniI4oiZZpiZqquaJsyq7ruq7ruq7ruq7ruq7ruq7ruq7ruq7ruq7ruq7ruq7ruq7rukBoyCoAQAIAQEdyJEdyJEVSJEVyJAcIDVkFAMgAAAgAwDEcQ1Ikx7IsTfM0T/M00RM90TM9VXRFFwgNWQUAAAIACAAAAAAAwJAMS7EczdEkUVIt1VI11VItVVQ9VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV1TRN0zSB0JCVAAAZAADkpKbUeg4SYpA5iUFoCEnEHMVcOumco1yMh5AjRkntIVPMEAS1mNBJhRTU4lpqHXNUi42tZEhBLbbGUiHlqAdCQ1YIAKEZAA7HARxNAxxLAwAAAAAAAABJ0wBNFAHNEwEAAAAAAADA0TRAEz1AE0UAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABxNAzRRBDRRBAAAAAAAAABNFAHRVAHRNAEAAAAAAABAE0XAM0VANFUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABxNAzRRBDRRBAAAAAAAAABNFAFRNQFPNAEAAAAAAABAE0VANE1AVE0AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAABDgAAARZCoSErAoA4AQCH40CSIEnwNIBjWfA8eBpME+BYFjwPmgfTBAAAAAAAAAAAAEDyNHgePA+mCZA0D54Hz4NpAgAAAAAAAAAAACB5HjwPngfTBEieB8+D58E0AQAAAAAAAAAAAPBME6YJ0YRqAjzThGnCNGGqAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAIABBwCAABPKQKEhKwKAOAEAh6NIEgAAOJJkWQAAoEiSZQEAgGVZngcAAJJleR4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAgAEHAIAAE8pAoSErAYAoAACHolgWcBzLAo5jWUCSLAtgWQBNA3gaQBQBgAAAgAIHAIAAGzQlFgcoNGQlABAFAOBwFMvSNFHkOJalaaLIcSxL00SRZWmapokiNEvTRBGe53mmCc/zPNOEKIqiaQJRNE0BAAAFDgAAATZoSiwOUGjISgAgJADA4TiW5XmiKIqmaZqqynEsy/NEURRNU1Vdl+NYlueJoiiapqq6LsvSNM8TRVE0TVV1XWia54miKJqmqrouNE0UTdM0VVVVXRea5ommaZqqqqquC88TRdM0TVV1XdcFomiapqmqruu6QBRN0zRV1XVdF4iiaJqmqrqu6wLTNE1VVV3XlWWAaaqqqrquLANUVVVd15VlGaCqquq6rivLANd1XdmVZVkG4LquK8uyLAAA4MABACDACDrJqLIIG0248AAUGrIiAIgCAACMYUoxpQxjEkIKoWFMQkghZFJSKimlCkIqJZVSQUilpFIySi2lllIFIZWSSqkgpFJSKQUAgB04AIAdWAiFhqwEAPIAAAhjlGLMOeckQkox5pxzEiGlGHPOOakUY84555yUkjHnnHNOSsmYc845J6VkzDnnnJNSOueccw5KKaV0zjnnpJRSQuicc1JKKZ1zzjkBAEAFDgAAATaKbE4wElRoyEoAIBUAwOA4lqVpnieKpmlJkqZ5nieapmlqkqRpnieKpmmaPM/zRFEUTVNVeZ7niaIomqaqcl1RFE3TNE1VJcuiKIqmqaqqCtM0TdNUVVWFaZqmaaqq68K2VVVVXdd1Yduqqqqu67rAdV3XdWUZuK7ruq4sCwAAT3AAACqwYXWEk6KxwEJDVgIAGQAAhDEIKYQQUgYhpBBCSCmFkAAAgAEHAIAAE8pAoSErAYBwAACAEIwxxhhjjDE2jGGMMcYYY4wxcQpjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcbYWmuttVYAGM6FA0BZhI0zrCSdFY4GFxqyEgAICQAAjEGIMegklJJKShVCjDkoJZWWWoqtQogxCKWk1FpsMRbPOQehpJRaiim24jnnpKTUWowxxlpcCyGllFqLLbYYm2whpJRSazHGWmMzSrWUWosxxhhrLEq5lFJrscUYa41FKJtbazHGWmutNSnlc0ux1VpjrLUmo4ySMcZaa6y11iKUUjLGFFOstdaahDDG9xhjrDHnWpMSwvgeUy2x1VprUkopI2SNqcZac05KCWWMjS3VlHPOBQBAPTgAQCUYQScZVRZhowkXHoBCQ1YCALkBAAhCSjHGmHPOOeeccw5SpBhzzDnnIIQQQgghpAgxxphzzkEIIYQQQkgZY8w55yCEEEIIoYSSUsqYc85BCCGEUkopJaXUOecghBBCKKWUUkpKqXPOQQghhFJKKaWUlFIIIYQQQgillFJKKSmllEIIIYQSSimllFJSSimFEEIIpZRSSimlpJRSCiGEEEoppZRSSkkppRRCCaWUUkoppZSSUkoppRBKKaWUUkopJaWUUkqllFJKKaWUUkpKKaWUSimllFJKKaWUlFJKKZVSSimllFJKKSmllFJKqZRSSimllFJSSimllFIppZRSSimlpJRSSimlUkoppZRSSkkppZRSSqWUUkoppZSSUkoppZRSKqWUUkoppQAAoAMHAIAAIyotxE4zrjwCRxQyTECFhqwEAMgAABAHsbTWWquMcspJSa1DRhrmoKTYSQchtVhLZSBByklKnYIIKQaphYwqpZiTlkLLmFIMYisxdIwxRznlVELHGAAAAIIAAAMRMhMIFECBgQwAOEBIkAIACgsMHcNFQEAuIaPAoHBMOCedNgAAQYjMEImIxSAxoRooKqYDgMUFhnwAyNDYSLu4gC4DXNDFXQdCCEIQglgcQAEJODjhhife8IQbnKBTVOpAAAAAAAAeAOABACDZACIiopnj6PD4AAkRGSEpMTlBEQAAAAAAOwD4AABIUoCIiGjmODo8PkBCREZISkxOUAIAAAEEAAAAAEAAAQgICAAAAAAABAAAAAgIT2dnUwAENRQAAAAAAAC5VgAAAgAAAC+MEqkKQ09MVU6uf3pwxvyCbZeRKj9Y/oJtl5EqP1h+gESCjJwcgRIAX0SMTzkMRRFVFUWralBRUC+VCyNotUJ/k27Gnztt1qe4If3+s5zKUwD0hmu0Dc+4nDh1it5wjbbhGZcTp05x66mNFJltCcEhIMYgKthirWAbbIEaqKEVDRpF1algg9aKxggKokErGNfoi4wVwdYKRjWiaEAjYFwffErpsBmRHxHAUp0+pXTYjMiPCGCpTreeakaKmjzNYJBjgCoGVQQ0gqJDK6CKMa2garMYi22tBrCIqA2gVoWJb73P05W9fe8MP2doCxxGPa5H+yhLTn83Ezm4w6jH9WgfZcnp72YiB3frlkWKIqcpCyYQELFGELCIbY1WtWIrBh2qoFNUBdSwvuWXqtWoOjQCCCLWeN0EtGKLjdii1fyJugn0SYtqDwTOX+x5X/D+PmlR7YHA+Ys97wve/wES5AkyGBi0AYnwWMKVYKmxtWJVpw6tICZub8t83bp2tYqq0SoWauW6zTlv5evzdyd+yxva54SX/2MzWIW/EK/S9ojW7ptn+pzw8n9sBqvwF+JV2h7R2n3zzDcAQLvdbrfb7fYutmABQIIwMEmSIAAAAAAAoK3IyEgAhmmYhimIabHa2NrY8zjigiKSUlLSpKRJSEpJSthozdJQUVFRMQ1LKzbZaM26NVuqoaKionLlnLOpnz9//ixqWNrCuooCIPr58+fPYho2YqioqKioAJ+BNaySb7MCzuQCA2zm8jm4TADe9zw/XnYwmXjfksjdrq9XITTR9zw/XnYwmXjfksjdrq9XITQhbgMAeAYAsgYAAMcAUa2nDIBjQFEvAAAgIAAAAAAAAACAtiIBgIgqgiKqRqyFqACAxVpjAQDUImAUAEBCUoDLEEoJw7IMw7Lf5vy7XYrLsuJEiHBYEACABJAAHvj8/TrcgIZ6v0Ns5k7b3Vkn6Ah8/n4dbkBDvd8hNnOn7e6sE3SI2wAAHoB2oKhbAMDCsGBh9AAQEBMAAAAAAAAAAFolAEBQQEFVxM6CVavWYhQAQEzDtFMAAFV7W3tDFABAVEqEyxBKGYbLMgxLv825/QoYCgUAHAAe+Pz3Oa/xUe/5jMFOtd/Wp/QEPv99zmt81Hs+Y7BT7bf1KT3iNgCAGzBsAMTdqQTMIAAAAAAAAACAVgkAABBAQMRWDVW1s7VXUQAQlRLhEkIpw3BZhmHptzkdAqg1sQQAAETVCgAAQIENzQNoIgAQXqj8td/CUsAGCpW/9ltYCtjANwDA7Ozs2B0cUjk4EDMzMxOAJAEAAAAgiwQA7LERq4phNW0Me9OeiopKQQSCEIAgBCBsYc3SqoUVS0sLC0vTwrA0DcPStGaKVSuYGJgorbQqu7LLNddcc712vXjHO17605+MdWgRUS1ii/RFr7TSSivd5S7XXHO9vus73vGOd7yjpZZaat9+m/O7slgs3rDllgv6/W39fr/f7y/UrC/5fD6fz5ce8Hg8zuBApEQQYCbCBwAG";

// src/sounds/stop2.ogg
var stop2_default = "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";

// src/sounds/stop3.ogg
var stop3_default = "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";

// src/sounds/tick.ogg
var tick_default = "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";

// src/sounds/withdraw.ogg
var withdraw_default = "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gDFMKaaUYUxCKCE0ikkIKYRMSkqplVRBSCWlUioIqaRUSkalpZRSyiCUUlIqFYRUSiqlAACwAwcAsAMLodCQlQBAHgAAQYhSjDHGnJRSKcacc05KqRRjzjknpWSMMeeck1IyxphzzkkpHXPOOeeklIw555xzUkrnnHPOOSmllM4555yUUkoInXNOSimlc845JwAAqMABACDARpHNCUaCCg1ZCQCkAgAYHMeyNE3TPE8UNUnSNM/zPFE0TU2yNM3zPE8UTZPneZ4oiqJpqirP8zxRFEXTVFWuK4qmaZqqqqpkWRRF0TRVVXVhmqapqqrqujBNUVRV1XVdyLJpqqrryjJs2zRV1XVlGaiqqsquLAPXVVXXlWUBAOAJDgBABTasjnBSNBZYaMhKACADAIAgBCGlFEJKKYSUUggppRASAAAw4AAAEGBCGSg0ZEUAECcAACAkpYJOSiWhlFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZNSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZSSUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkkppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllAoA0I1wANB9MKEMFBqyEgBIBQAAjFGKMQipxVYhxJhzElprrUKIMecktJRiz5hzEEppLbaeMccglJJai72UzklJrbUYeyodo5JSSzH23kspJaXYYuy9p5BCji3G2HvPMaUWW6ux915jSrHVGGPvvfcYY6ux1t577zG2VmuOBQBgNjgAQCTYsDrCSdFYYKEhKwGAkAAAwhilGGPMOeecc05KyRhzzkEIIYQQSikZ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";

// src/sounds.js
var CLIPS = { bell: bell_default, bet: bet_default, click: click_default, coins: coins_default, count: count_default, deposit: deposit_default, lever: lever_default, lose: lose_default, nope: nope_default, notch: notch_default, pair: pair_default, release: release_default, stop1: stop1_default, stop2: stop2_default, stop3: stop3_default, tick: tick_default, withdraw: withdraw_default };
var MASTER = 0.3;
var TUNE = 0.78;
function createSounds({ muted = false } = {}) {
  let context = null;
  let master = null;
  let off = muted;
  const buffers = /* @__PURE__ */ new Map();
  const open = () => {
    if (context) return context;
    const Audio = window.AudioContext ?? window.webkitAudioContext;
    if (!Audio) return null;
    try {
      context = new Audio();
      master = context.createGain();
      master.gain.value = MASTER;
      master.connect(context.destination);
    } catch {
      context = null;
    }
    return context;
  };
  const load = (name) => {
    if (!buffers.has(name)) {
      const text = atob(CLIPS[name]);
      const bytes = new Uint8Array(text.length);
      for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i);
      buffers.set(
        name,
        context.decodeAudioData(bytes.buffer).catch(() => null)
      );
    }
    return buffers.get(name);
  };
  return {
    get muted() {
      return off;
    },
    setMuted(value) {
      off = !!value;
    },
    /** Decodes every clip ahead of time, so the first tick is not late. Call from a click. */
    warm() {
      if (off || !open()) return;
      for (const name of Object.keys(CLIPS)) void load(name);
    },
    /** Plays a clip. `delay` is in milliseconds, `rate` is playback speed. */
    play(name, { delay = 0, rate = 1, volume = 1 } = {}) {
      if (off || !CLIPS[name] || !open()) return;
      if (context.state === "suspended") void context.resume().catch(() => {
      });
      const at = context.currentTime + delay / 1e3;
      void load(name).then((buffer) => {
        if (!buffer || !context || off) return;
        const source = context.createBufferSource();
        const gain = context.createGain();
        source.buffer = buffer;
        source.playbackRate.value = rate * TUNE;
        gain.gain.value = volume;
        source.connect(gain).connect(master);
        source.start(Math.max(at, context.currentTime));
      });
    },
    dispose() {
      void context?.close().catch(() => {
      });
      context = null;
      buffers.clear();
    }
  };
}

// src/plugin.jsx
import { jsx, jsxs } from "react/jsx-runtime";
var ID = "hermes-slots";
var REFRESH_MS = 3e4;
var KEYBINDS_AREA2 = sdk.KEYBINDS_AREA ?? "keybinds";
var PALETTE_AREA2 = sdk.PALETTE_AREA ?? "palette";
function isMainWindow() {
  const query = new URLSearchParams(window.location.search);
  return !query.get("win") && query.get("peer") !== "1" && query.get("watch") !== "1";
}
function createStore(initial) {
  let value = initial;
  const listeners = /* @__PURE__ */ new Set();
  return {
    get: () => value,
    set(change) {
      value = { ...value, ...change };
      for (const listener of listeners) listener();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    }
  };
}
function Chip({ store, onToggle }) {
  const { hidden, view } = useSyncExternalStore(store.subscribe, store.get);
  const label = `Slot machine: ${summarize(view)}`;
  return /* @__PURE__ */ jsxs(
    "button",
    {
      "aria-label": `${label}. ${hidden ? "Show" : "Hide"} the machine`,
      "data-hermes-slots": "chip",
      onClick: onToggle,
      style: { alignItems: "center", background: "none", border: 0, color: "inherit", cursor: "pointer", display: "inline-flex", font: "inherit", gap: 4, padding: 0 },
      title: `${label}. Click to ${hidden ? "show" : "hide"}.`,
      type: "button",
      children: [
        /* @__PURE__ */ jsx("svg", { "aria-hidden": "true", fill: "none", height: "13", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.3", viewBox: "0 0 16 16", width: "13", children: /* @__PURE__ */ jsx("path", { d: GLYPH }) }),
        /* @__PURE__ */ jsx("span", { style: { fontVariantNumeric: "tabular-nums" }, children: view.coins }),
        view.interest > 0 && /* @__PURE__ */ jsxs("span", { "aria-hidden": "true", children: [
          "+",
          view.interest
        ] })
      ]
    }
  );
}
function rolls() {
  return Array.from(crypto.getRandomValues(new Uint32Array(15)), (value) => value / 2 ** 32);
}
var plugin_default = {
  id: ID,
  name: "Slot Pet",
  description: "A little slot machine with a piggy bank. Play coins only.",
  register(ctx) {
    if (!isMainWindow()) return;
    const start = Date.now();
    let game = restoreGame(ctx.storage.get("game", null), start) ?? createGame(start);
    ctx.storage.set("game", game);
    let ui = ctx.storage.get("ui", {});
    if (typeof ui !== "object" || ui === null) ui = {};
    const saveUi = (change) => {
      ui = { ...ui, ...change };
      ctx.storage.set("ui", ui);
    };
    const store = createStore({ hidden: ui.hidden === true, view: describe(game, start) });
    const sounds = createSounds({ muted: ui.muted === true });
    let disposed = false;
    let lastSignature = "";
    ctx.onDispose(() => {
      disposed = true;
      sounds.dispose();
    });
    const refresh = () => {
      if (disposed) return;
      const view2 = describe(game, Date.now());
      const signature = JSON.stringify(view2);
      if (signature === lastSignature) return;
      lastSignature = signature;
      overlay.render(view2);
      store.set({ view: view2 });
    };
    const run = (action, options = {}) => {
      const now = Date.now();
      const result = act(game, action, now, action === "spin" ? { rolls: rolls() } : options);
      if (result.done) {
        game = result.game;
        ctx.storage.set("game", game);
      }
      const view2 = describe(game, now);
      refresh();
      return { ...result, view: view2 };
    };
    const overlay = createOverlay({
      ctx,
      position: ui.position,
      sounds,
      onAction: run,
      onMoved: (position) => saveUi({ position }),
      onMuted: (muted) => saveUi({ muted })
    });
    const setHidden = (hidden) => {
      saveUi({ hidden });
      overlay.setHidden(hidden);
      store.set({ hidden });
    };
    const show = () => {
      if (store.get().hidden) setHidden(false);
    };
    const view = () => store.get().view;
    const commands = [
      {
        id: "spin",
        label: "pull the lever",
        detail: () => `bet ${view().bet}, ${view().coins} coins`,
        keys: ["mod+alt+l"],
        run: () => {
          show();
          overlay.spin();
        }
      },
      {
        id: "bank",
        label: "open the piggy bank",
        detail: () => `${view().savings} saved`,
        run: () => {
          show();
          overlay.toggleBank();
        }
      },
      {
        id: "collect",
        label: "collect interest",
        detail: () => view().interest ? `${view().interest} ready` : "none yet",
        run: () => {
          show();
          overlay.say(overlay.bank("collect").message);
        }
      },
      {
        id: "save",
        label: "save all coins",
        detail: () => `${view().coins} coins`,
        run: () => {
          show();
          overlay.say(overlay.bank("deposit", { amount: "all" }).message);
        }
      },
      {
        id: "sound",
        label: "turn sound on or off",
        detail: () => ui.muted === true ? "off" : "on",
        run: () => {
          show();
          overlay.say(overlay.toggleSound() ? "Sound off." : "Sound on.");
        }
      }
    ];
    overlay.setHidden(store.get().hidden);
    refresh();
    ctx.registerMany([
      { area: sdk.STATUSBAR_AREAS.right, id: "chip", render: () => /* @__PURE__ */ jsx(Chip, { onToggle: () => setHidden(!store.get().hidden), store }) },
      {
        area: PALETTE_AREA2,
        id: "palette-toggle",
        data: {
          id: `${ID}.toggle`,
          label: "Slot Pet: show or hide the machine",
          detail: () => store.get().hidden ? "hidden" : "shown",
          detailVariant: "state",
          keepOpen: true,
          keywords: ["slot", "slots", "machine", "casino", "hide", "show"],
          run: () => setHidden(!store.get().hidden)
        }
      },
      ...commands.map((item) => ({
        area: PALETTE_AREA2,
        id: `palette-${item.id}`,
        data: { id: `${ID}.${item.id}`, action: `${ID}.${item.id}`, label: `Slot Pet: ${item.label}`, detail: item.detail, keywords: ["slot", "slots", "machine", "piggy", "coins", item.id], run: item.run }
      })),
      ...commands.map((item) => ({
        area: KEYBINDS_AREA2,
        id: `key-${item.id}`,
        data: { id: `${ID}.${item.id}`, category: "view", defaults: item.keys ?? [], label: `Slot Pet: ${item.label}`, run: item.run }
      }))
    ]);
    ctx.setInterval(refresh, REFRESH_MS);
    ctx.addEventListener(window, "focus", refresh);
  }
};
export {
  plugin_default as default
};
