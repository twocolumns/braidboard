'use strict'
const $ = (s) => document.querySelector(s),
  panel = $('#panel'),
  msg = $('#message')
const icons = {
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  book: 'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  close: 'M5 5l14 14M5 19L19 5',
  undo: 'M9 4L3 10l6 6M3 10h11q8 0 7 10',
  reset: 'M3 4v6h6M3 10a9 9 0 1 1 2 8',
  bulb: 'M9 18c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9z M10 22h4',
}
document
  .querySelectorAll('[data-i]')
  .forEach((b) =>
    b.insertAdjacentHTML(
      'afterbegin',
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="' +
        icons[b.dataset.i] +
        '"/></svg>',
    ),
  )
// Rows contain sources, fixed relay cartridges, adaptive machines and receivers.
// Each solution entry connects output i (or i.1) to input j (or j.1).
const levels = [
  [
    'First contact',
    'Connect gold to LEFT and mint to RIGHT.',
    'R B / RY BG / + / YG',
    '0>2 1>3 2>4 3>4.1 4>5',
    2,
  ],
  [
    'Relay race',
    'Turn coral into mint using the right Relays.',
    'R / RB RY / YG / G',
    '0>2 2>3 3>4',
  ],
  [
    'Double duty',
    'Draw two wires from the same Source.',
    'B / BR BY / + / YR',
    '0>1 0>2 2>3 1>3.1 3>4',
  ],
  [
    'Crossed wires',
    'Unbraid the cable and reverse its cores.',
    'RB / - / + / BR',
    '0>1 1.1>2 1>2.1 2>3',
  ],
  [
    'Split shift',
    'Light both Receivers. LEFT carries the left core.',
    'YG / - / GB YR / B R',
    '0>1 1.1>2 1>3 2>4 3>5',
  ],
  [
    'Encore',
    'Reuse a Relay output to fill both slots.',
    'G / GB GR / + / BB',
    '0>1 1>3 1>3.1 3>4',
  ],
  [
    'Inside job',
    'Build the inner braid first. Keep the sheath intact.',
    'R B G / + / + / R(BG)',
    '1>3 2>3.1 0>4 3>4.1 4>5',
  ],
  [
    'Mirror image',
    'Rebuild the pairs before joining them.',
    'RB GY / - - / + + / + / (GY)(BR)',
    '0>2 1>3 3>4 3.1>4.1 2.1>5 2>5.1 4>6 5>6.1 6>7',
  ],
  [
    'Two of a kind',
    'Power both Receivers with a shared signal.',
    'RB / - / RG BY / + + / YG GG',
    '0>1 1>2 1.1>3 3>4 2>4.1 2>5 2>5.1 4>6 5>7',
  ],
]
levels.push(...catalog.map((b) => [b.title, b.tip]))
const colors = { R: '#ff6576', B: '#50bbff', Y: '#ffcb58', G: '#52ebbf' },
  names = { R: 'coral', B: 'blue', Y: 'gold', G: 'mint' }
const label = { s: 'Source', r: 'Relay', '+': 'Braider', '-': 'Unbraider', t: 'Receiver' }
const num = (i) => String(i + 1).padStart(2, '0'),
  pair = (a, b) => '(' + a + b + ')'
function parse(s) {
  let i = 0
  function read() {
    let x = s[i++]
    if (x != '(') return x
    let p = [read(), read()]
    i++
    return p
  }
  return read()
}
function encode(t) {
  return typeof t == 'string' ? t : pair(...t.map(encode))
}
function describe(t) {
  return !t
    ? 'empty'
    : names[t] ||
        'braid of ' +
          parse(t)
            .map((x) => describe(encode(x)))
            .join(' then ')
}
const circle = (x, y, r, c, extra = '') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${extra}/>`
const rect = (x, y, w, h, r, c, s = 'none') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${s}"/>`
const path = (d, c, w, extra = '') =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`
function core(t, x, y, r) {
  if (!t) return ''
  if (colors[t])
    return (
      circle(x, y, r, colors[t]) +
      path(
        { R: 'M-4 0h8', B: 'M0 -4v8', Y: 'M-3 3l6-6', G: 'M-3 -3l6 6M3 -3l-6 6' }[t],
        '#112032',
        2.2,
        `transform="translate(${x} ${y}) scale(${r / 10})"`,
      )
    )
  let p = parse(t)
  return (
    rect(x - r * 1.33, y - r * 0.79, r * 2.66, r * 1.58, r * 0.76, '#101721', '#a4b4c9') +
    p
      .map((s, i) =>
        core(encode(s), x + (i - 0.5) * 1.21 * r, y, r * (Array.isArray(s) ? 0.42 : 0.5)),
      )
      .join('')
  )
}
function cable(a, b, t, ghost = false) {
  const dx = (b.x - a.x) * 0.53,
    dy = (b.y - a.y) * 0.53
  const d = `M${a.x} ${a.y} C${a.x + (portrait ? 0 : dx)} ${a.y + (portrait ? dy : 0)} ${b.x - (portrait ? 0 : dx)} ${b.y - (portrait ? dy : 0)} ${b.x} ${b.y}`
  let c = colors[t] || '#b0bed3'
  return (
    path(d, '#070b11', 13) +
    path(d, c, 15, 'opacity=".12"') +
    path(d, c, 8) +
    (colors[t] ? '' : path(d, '#364257', 4, 'stroke-dasharray="1 6"')) +
    path(d, 'white', 3, 'class="pulse" opacity=".65" stroke-dasharray="5 195"')
  )
}

// A tap that opens a dialog can dispatch its synthetic click on the newly
// visible button under the finger. Consume only that same tap's click.
let dialogTap
document.addEventListener(
  'pointerdown',
  () => {
    dialogTap = null
  },
  true,
)
document.addEventListener(
  'pointerup',
  (e) => {
    if (e.pointerType === 'touch' && !$('dialog').open)
      dialogTap = { x: e.clientX, y: e.clientY, when: performance.now() }
  },
  true,
)
document.addEventListener(
  'click',
  (e) => {
    if (!dialogTap || !e.detail || !$('dialog').open) return
    const { x, y, when } = dialogTap
    dialogTap = null
    if (performance.now() - when < 600 && Math.hypot(x - e.clientX, y - e.clientY) < 8) {
      e.preventDefault()
      e.stopImmediatePropagation()
    }
  },
  true,
)

function foundationNodes(layout) {
  let rows = layout.split(' / ')
  return rows.flatMap((row, l) =>
    row.split(' ').map((code, j, arr) => {
      let kind = l === 0 ? 's' : l === rows.length - 1 ? 't' : code.length === 2 ? 'r' : code
      return {
        kind,
        code,
        type: code.length === 1 ? code : '(' + code + ')',
        l,
        depth: rows.length,
        j,
        total: arr.length,
      }
    }),
  )
}
function evaluateFoundation(nodes, e) {
  let out = {},
    bad = [],
    complete = true
  nodes.forEach(({ kind, code, type }, i) => {
    let a = out[e[i]],
      b = out[e[i + '.1']]
    if (e[i] && !a) bad.push(String(i))
    if (e[i + '.1'] && !b) bad.push(i + '.1')
    switch (kind) {
      case 's':
        out[i] = type
        break
      case 'r':
        if (a === code[0]) out[i] = code[1]
        else if (a) bad.push(String(i))
        break
      case '+':
        if (a && b) out[i] = pair(a, b)
        break
      case '-':
        if (a?.startsWith('(')) [out[i], out[i + '.1']] = parse(a).map(encode)
        else if (a) bad.push(String(i))
        break
      case 't':
        if (a !== type) {
          complete = false
          if (a) bad.push(String(i))
        }
    }
  })
  return { out, bad, complete }
}
