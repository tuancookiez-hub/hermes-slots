// All the artwork, drawn here as SVG. Nothing is loaded from anywhere.
// The look is chunky low-resolution pixel art: a grimy, rusted cabinet in a dark room, lit by its
// own orange trim and a black screen of bright symbols. Everything sits on a two-unit grid and is
// drawn with crisp edges, so it stays blocky at any zoom.

export const BLACK = '#0c0707'
export const SOOT = '#1a0f0d'
export const RUST = '#3d231d'
export const RUST_LIGHT = '#5e372b'
export const RUST_DARK = '#27150f'
export const STAIN = '#6f3d21'
export const NEON = '#ff6a1a'
export const NEON_DIM = '#8a3410'
export const HOT = '#ff2a2a'
export const BLOOD = '#a3131b'
export const YELLOW = '#ffd21f'
export const AMBER = '#e08a00'
export const BONE = '#f2e6d0'
export const STEEL = '#8c8c94'
export const STEEL_DARK = '#4a4a52'

// Names the rest of the plugin uses for its three interface colours.
export const INK = BLACK
export const CREAM = BONE
export const GOLD = YELLOW

const PALETTE = {
  R: HOT,
  r: BLOOD,
  G: '#35d04a',
  g: '#177a2c',
  Y: YELLOW,
  y: AMBER,
  W: '#fff7e6',
  B: '#3fb4ff',
  b: '#1b62c9',
  O: NEON,
  K: BLACK,
  P: '#e87a9a',
  p: '#a94f6c',
  S: '#ffc0cf',
  E: YELLOW
}

/** Turns rows of palette letters into SVG rects, one unit a pixel. Dots are empty. */
function pixels(rows) {
  let out = ''
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const key = row[x]
      let end = x + 1
      while (end < row.length && row[end] === key) end += 1
      if (PALETTE[key]) out += `<rect x="${x}" y="${y}" width="${end - x}" height="1" fill="${PALETTE[key]}"${key === 'E' ? ' class="hs-pig-eye"' : ''}/>`
      x = end
    }
  })
  return out
}

const SYMBOL_ROWS = {
  cherry: ['......gg..', '.....g.g..', '....g..g..', '...g...g..', '.RR...RR..', 'RRRR.RRRR.', 'RWRR.RWRR.', 'RRRr.RRRr.', '.rr...rr..', '..........'],
  lemon: ['..........', '....YYY.g.', '..YYYYYYg.', '.YYWYYYYY.', 'YYWYYYYYY.', 'YYYYYYYYY.', 'YYYYYYYyy.', '.YYYYYyy..', '..yyyyy...', '..........'],
  clover: ['..GG..GG..', '.GGGG.GGGG', '.GGWGGGGGG', '..GGGgGGG.', '...GgGgG..', '..GGGgGGG.', '.GGGGgGGGG', '.GGGG.gGGG', '..GG..gGG.', '......gg..'],
  bell: ['....yy....', '....YY....', '...YYYY...', '..YWYYYY..', '..YWYYYY..', '..YYYYYy..', '.YYYYYYYy.', 'YYYYYYYYYY', 'yyyyyyyyyy', '....OO....'],
  diamond: ['..........', '..BBBBBB..', '.BWWBBBBb.', 'BBWBBBBBbb', '.BBBBBBbb.', '..BBBBbb..', '...BBbb...', '....Bb....', '..........', '..........'],
  seven: ['..........', '.RRRRRRRR.', '.RWWWWWRR.', '.rr...RRr.', '.....RRr..', '....RRr...', '...RRr....', '...RRr....', '...RRr....', '...rr.....']
}

const sprite = (rows, width, height, extra = '') => `<svg viewBox="0 0 ${rows[0].length} ${rows.length}" width="${width}" height="${height}" shape-rendering="crispEdges" aria-hidden="true"${extra}>${pixels(rows)}</svg>`

export const drawSymbol = (id, size = 20) => sprite(SYMBOL_ROWS[id], size, size)

export const COIN = sprite(['.YYYYY.', 'YYyyyYY', 'YyYWYyY', 'YyYYYyY', 'YyYYYyY', 'YYyyyYY', '.yyyyy.'], 14, 14)

export const SPEAKER = on =>
  `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" shape-rendering="crispEdges" aria-hidden="true"><path d="M2.5 6h2.500L8 3.500v9L5 10H2.500z" fill="currentColor"/>${on ? '<path d="M10.500 6v4M13 4v8"/>' : '<path d="M10.500 6l3.500 4M14 6l-3.500 4"/>'}</svg>`

// The machine is drawn in a 170 x 200 box. The cabinet fills x 4 to 140 and the lever lives to its right.
export const MACHINE = { width: 170, height: 200, pivot: { x: 148, y: 116 }, knob: { x: 158, rest: 56, pulled: 152 }, tray: { x: 72, y: 162 } }

const box = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`

/** One eye: a dark socket with a glowing pupil, and the shapes its moods swap in. */
const eye = x =>
  box(x, 38, 14, 14, BLACK) +
  `<g class="hs-eye-open">${box(x + 4, 42, 6, 6, HOT, ' class="hs-pupil"')}${box(x + 6, 42, 2, 2, YELLOW, ' class="hs-pupil"')}</g>` +
  `<g class="hs-eye-happy">${box(x + 2, 46, 2, 4, YELLOW)}${box(x + 4, 42, 2, 4, YELLOW)}${box(x + 6, 40, 2, 4, YELLOW)}${box(x + 8, 42, 2, 4, YELLOW)}${box(x + 10, 46, 2, 4, YELLOW)}</g>` +
  `<g class="hs-eye-star">${box(x + 4, 40, 6, 10, YELLOW)}${box(x + 2, 42, 10, 6, YELLOW)}${box(x + 6, 44, 2, 2, HOT)}</g>` +
  box(x, 38, 14, 6, RUST_DARK, ' class="hs-eye-sad"')

const bulbs = [18, 38, 58, 82, 102, 122].map((x, i) => box(x, 30, 4, 4, BLOOD, ` class="hs-bulb hs-bulb-${i % 2}"`)).join('')
const hazard = Array.from({ length: 16 }, (_, i) => box(8 + i * 8, 178, 4, 6, YELLOW)).join('')
const teeth = [42, 50, 58, 66, 74, 82, 90, 98].map(x => box(x, 152, 4, 4, BONE)).join('') + [46, 54, 62, 70, 78, 86, 94].map(x => box(x, 168, 4, 4, BONE)).join('')

export const drawMachine = () =>
  `<svg class="hs-cabinet" viewBox="0 0 ${MACHINE.width} ${MACHINE.height}" width="${MACHINE.width}" height="${MACHINE.height}" shape-rendering="crispEdges" aria-hidden="true">` +
  // Feet, and the lever's mount behind the cabinet's edge.
  box(14, 188, 24, 8, BLACK) +
  box(106, 188, 24, 8, BLACK) +
  box(138, 106, 14, 20, BLACK) +
  box(140, 108, 10, 16, STEEL_DARK) +
  // The cabinet: a black outline, rusted panels, a lit left edge and a shadowed right one.
  box(4, 26, 136, 162, BLACK) +
  box(6, 28, 132, 158, RUST) +
  box(6, 28, 4, 158, RUST_LIGHT) +
  box(130, 28, 8, 158, RUST_DARK) +
  box(10, 28, 120, 2, RUST_LIGHT) +
  box(14, 146, 12, 4, STAIN) +
  box(18, 150, 4, 8, STAIN) +
  box(112, 36, 10, 4, STAIN) +
  box(116, 40, 4, 6, STAIN) +
  box(114, 160, 12, 4, STAIN) +
  box(24, 42, 6, 2, RUST_DARK) +
  box(12, 36, 2, 2, BLACK) +
  box(132, 148, 2, 2, BLACK) +
  box(12, 170, 2, 2, BLACK) +
  box(132, 36, 2, 2, BLACK) +
  box(8, 178, 128, 6, BLACK) +
  hazard +
  // The sign on top, which shows the pot.
  box(26, 2, 92, 28, BLACK) +
  box(28, 4, 88, 24, NEON) +
  box(30, 6, 84, 20, BLACK) +
  box(10, 26, 124, 2, BLACK) +
  bulbs +
  eye(44) +
  eye(86) +
  // The screen. The reels themselves are HTML, laid over this frame.
  box(8, 56, 128, 86, BLACK) +
  box(10, 58, 124, 82, NEON, ' class="hs-trim"') +
  box(14, 62, 116, 74, BLACK) +
  // The tray is its mouth.
  box(34, 146, 76, 30, BLACK) +
  box(36, 148, 72, 2, NEON_DIM) +
  box(38, 150, 68, 24, SOOT) +
  teeth +
  box(56, 164, 32, 4, BLOOD, ' class="hs-tongue"') +
  box(60, 168, 24, 4, HOT, ' class="hs-tongue"') +
  `</svg>`

/** The lever, drawn for how far it is pulled: 0 is up, 1 is all the way down. */
export function leverShape(pull) {
  const { knob, pivot } = MACHINE
  // Everything lands on the two-unit grid, so the lever moves in pixel steps like the rest.
  const snap = value => Math.round(value / 2) * 2
  const y = snap(knob.rest + (knob.pulled - knob.rest) * pull)
  // Halfway down the knob is nearest the viewer, so it is drawn a little bigger.
  const r = 8.5 + 2 * Math.sin(Math.PI * pull)
  const x = snap(knob.x + 3 * Math.sin(Math.PI * pull))
  return { r, x, y, x0: pivot.x, y0: pivot.y }
}

export const drawLever = () =>
  `<svg class="hs-lever" viewBox="0 0 ${MACHINE.width} ${MACHINE.height}" width="${MACHINE.width}" height="${MACHINE.height}" shape-rendering="crispEdges" aria-hidden="true">` +
  `<line class="hs-arm-out" stroke="${BLACK}" stroke-width="8" stroke-linecap="square"/>` +
  `<line class="hs-arm-in" stroke="${STEEL}" stroke-width="4" stroke-linecap="butt"/>` +
  box(MACHINE.pivot.x - 6, MACHINE.pivot.y - 6, 12, 12, BLACK) +
  box(MACHINE.pivot.x - 4, MACHINE.pivot.y - 4, 8, 8, STEEL) +
  box(MACHINE.pivot.x - 2, MACHINE.pivot.y - 2, 4, 4, STEEL_DARK) +
  // The knob is a blocky ball, drawn round its own middle and moved as one piece.
  `<g class="hs-knob">${box(-6, -10, 12, 20, BLACK)}${box(-10, -6, 20, 12, BLACK)}${box(-8, -8, 16, 16, BLACK)}${box(-4, -8, 8, 16, HOT)}${box(-8, -4, 16, 8, HOT)}${box(-6, -6, 12, 12, HOT)}${box(2, 2, 4, 4, BLOOD)}${box(-2, 4, 6, 2, BLOOD)}${box(4, -2, 2, 6, BLOOD)}${box(-4, -6, 4, 2, '#ff9a80')}${box(-6, -4, 2, 4, '#ff9a80')}</g>` +
  `</svg>`

const PIG_ROWS = [
  '....................',
  '....pp..............',
  '...pPPp...PPPPPP....',
  '...pPPPPPPPKKKKPPP..',
  '..PPPPPPPPPPPPPPPPPp',
  '.PPPPPPPPPPPPPPPPPPp',
  'SSSPPEPPPPPPPPPPPPP.',
  'SKSPPPPPPPPPPPPPPPP.',
  'SSSPPPPPPPPPPPPPPPp.',
  '.PPPPPPPPPPPPPPPPPp.',
  '..PPPPPPPPPPPPPPPpp.',
  '...pPPPPPPPPPPPppp..',
  '...pPp.pPp..pPp.pPp.',
  '...KKK.KKK..KKK.KKK.',
  '....................',
  '....................'
]
export const PIG = sprite(PIG_ROWS, 60, 48)

/** The status bar's icon: a small slot machine in the bar's own colour. */
export const GLYPH = 'M3 4.500h8v8.500H3zM11 9.500h1.800V5M4.800 7h4.400v3H4.800zM6.300 7v3M7.700 7v3'
