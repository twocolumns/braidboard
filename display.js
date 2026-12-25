const palette = { '&': '#c3d3e9', '|': '#f4b967', '>': '#6cd2ff', '=': '#71e6b9', V: '#fb91b0' }
const glyph = { '&': '·', '|': '/', '>': '›', '=': '↔' }
const tech = { '&': 'Braid', '|': 'Flux', '>': 'Relay', '=': 'Coupler' }
const captions = {
  Source: 'A permanent supply. Reuse it freely.',
  Test: 'Temporary feed. Seal its dependency in the Forge carrying the same letter.',
  Forge:
    'Feed the result of a test into this device. Its cartridge seals only the matching test letter. Other test letters stay open.',
  Driver: 'Plug in the Relay first and its matching signal second.',
  Nullifier: 'A Relay that converts a matching signal into Void.',
  Braider: 'Combine the two specified signals in order.',
  Unbraider: 'Separate the braid into left and right.',
  'Flux L': 'Place the supplied signal in the left channel.',
  'Flux R': 'Place the supplied signal in the right channel.',
  Switchboard:
    'Connect Flux, the left route, then the right route. Both cartridges must deliver the same result.',
  Reactor: 'Feed Void to produce the requested signal.',
  Coupler: 'Load the forward and reverse cartridges.',
  Release: 'Release the forward and reverse cartridges from a Coupler.',
  Receiver: 'Deliver the exact signature shown, with no open Test Feeds.',
  Oracle: 'Supplies a choice between a signal and its Nullifier.',
  Rebound: 'Recover a signal from a cartridge that produces it when given an outgoing Relay.',
  Thaw: 'Remove two nested Nullifiers.',
  Breaker: 'Turn a blocked pair of Nullifiers into a choice.',
  Forklift: 'Turn a Relay into a choice of its input Nullifier or its output.',
  Encore: 'Recover a signal from a cartridge that turns its own Nullifier into that signal.',
}
function labText(x, y, value, size = 12, color = '#dde7f4') {
  return `<text x="${x}" y="${y}" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="${size}" letter-spacing=".4" fill="${color}">${value}</text>`
}
function sig(t, x, y, r) {
  if (colors[t]) return core(t, x, y, r * 0.68)
  if (t === V)
    return (
      circle(x, y, r * 0.6, '#090a13', `stroke="#fb91b0" stroke-width="${r * 0.11}"`) +
      circle(x, y, r * 0.19, '#fb91b0')
    )
  let [a, b] = parts(t),
    c = palette[t[0]],
    unit = t[0]
  let shape = rect(
    x - 1.48 * r,
    y - 0.83 * r,
    2.96 * r,
    1.66 * r,
    unit === '&' ? r * 0.8 : r * 0.32,
    '#0e1520',
    c,
  )
  if (unit === '|') shape = shape.replace('/>', ` stroke-dasharray="${r * 0.22} ${r * 0.11}"/>`)
  let sub = (s, xx) => sig(s, xx, y, r * (s.length === 1 ? 0.75 : 0.39))
  return (
    shape +
    sub(a, x - r * 0.78) +
    labText(x, y + r * 0.23, glyph[unit], r * 0.78, c) +
    sub(b, x + r * 0.78)
  )
}
function words(t) {
  if (t === V) return 'Void'
  if (names[t]) return names[t]
  let [a, b] = parts(t)
  if (t[0] === '>' && b === V) return 'Nullifier(' + words(a) + ')'
  return tech[t[0]] + '(' + words(a) + ', ' + words(b) + ')'
}
let currentLab = null,
  labState
function labDraw() {
  const stage = $('#stage'),
    depth = nodes[0].depth,
    rows = Math.max(...nodes.map((m) => m.total))
  const sw = stage.clientWidth,
    sh = stage.clientHeight
  portrait = sw < 680
  let W = portrait ? Math.max(400, rows * 202 + 26) : Math.max(800, depth * 246),
    H = portrait ? depth * 200 : Math.max(346, rows * 174)
  panel.setAttribute('viewBox', `0 0 ${W} ${H}`)
  let { out, complete, deps } = (labState = inspect(currentLab, edges))
  won = complete
  ports = {}
  let devices = nodes
    .map((m) => {
      let { id, l, j, total, ins, outputs, name, tag } = m
      let x = portrait
        ? (total < 3 ? Math.min(412, W) / 2 : W / 2) + (j - (total - 1) / 2) * 202
        : (W * (l + 0.5)) / depth
      let y = portrait ? (H * (l + 0.5)) / depth : H / 2 + (j - (total - 1) / 2) * 174
      let live = m.target ? won : !!out[id]
      let trim = m.rare ? '#c499ff' : tag ? '#ffc46b' : '#576982'
      let fill = m.rare ? '#2a203f' : tag ? '#2d2927' : '#1b2533'
      let open = [...(deps[id] || [])].map((a) => nodes[a].tag).join('')
      let body =
        rect(-86, -61, 172, 130, 19, '#080d15') + rect(-86, -65, 172, 130, 19, fill, trim)
      let header = name.toUpperCase() + (tag ? ' ' + tag : '')
      body += labText(
        !portrait && ins.length === 3 ? 23 : 0,
        portrait ? (m.target ? 49 : !ins.length ? -43 : 4) : ins.length === 3 ? -48 : -43,
        header,
        13,
        m.rare || tag ? trim : '#e4eefa',
      )
      body += circle(71, portrait ? 0 : -49, 3, live ? '#65f8c9' : '#59687b')
      if (open && !m.test)
        body += labText(portrait ? -63 : 0, portrait ? 4 : 55, open, 11, '#ffca78')
      let solo = !ins.length || !outputs.length
      for (let side of [-1, 1]) {
        let arr = side < 0 ? ins : outputs
        arr.forEach((t, j) => {
          let key = id + (j ? '.' + j : ''),
            offset = (j - (arr.length - 1) / 2) * (portrait ? 56 : arr.length === 3 ? 42 : 46)
          let dx = portrait ? offset : 86 * side,
            dy = portrait ? 65 * side : offset + (arr.length === 3 ? 9 : 8)
          let active = side > 0 ? !!out[key] : edges[key] != null
          ports[(side > 0 ? 'o' : 'd') + key] = {
            id: key,
            t,
            side,
            x: x + dx,
            y: y + dy,
            active,
          }
          let sx = solo ? 0 : portrait ? offset : side * 35,
            sy = solo ? (portrait ? side * 5 : 7) : portrait ? side * 28 : dy
          let size = solo ? (portrait ? 34 : 37) : portrait ? (arr.length === 3 ? 16 : 19) : 19
          body += sig(t, sx, sy, size)
        })
      }
      if (!solo && !portrait) body += labText(0, 13, '›', 21, '#93a6c2')
      return `<g transform="translate(${x} ${y})" data-machine="${id}" style="cursor:zoom-in">${body}</g>`
    })
    .join('')
  let wires = Object.entries(edges)
    .map(([d, o]) => {
      let a = ports['o' + o],
        b = ports['d' + d],
        span = nodes[parseInt(d)].l - nodes[parseInt(o)].l
      if (span < 2) return cable(a, b, out[o])
      // Carry long connections around cases in the gutter.
      let near = portrait ? a.x < W / 2 : a.y < H / 2
      let rail = (near ? 1 : -1) * (7 + (parseInt(o) % 3) * 4) + (near ? 0 : portrait ? W : H)
      let u = portrait ? a.y : a.x,
        v = portrait ? b.y : b.x,
        f = portrait ? a.x : a.y,
        g = portrait ? b.x : b.y
      let p = (x, y) => (portrait ? y + ' ' + x : x + ' ' + y)
      let dpath =
        'M' +
        p(u, f) +
        ' Q' +
        p(u + 30, f) +
        ' ' +
        p(u + 30, rail + (f > rail ? 12 : -12)) +
        ' Q' +
        p(u + 30, rail) +
        ' ' +
        p(u + 45, rail) +
        ' L' +
        p(v - 45, rail) +
        ' Q' +
        p(v - 30, rail) +
        ' ' +
        p(v - 30, rail + (g > rail ? 12 : -12)) +
        ' Q' +
        p(v - 30, g) +
        ' ' +
        p(v, g)
      return (
        path(dpath, '#080f19', 11) +
        path(dpath, colors[out[o]] || palette[out[o][0]], 6) +
        path(dpath, 'white', 2, 'class="pulse" opacity=".65" stroke-dasharray="5 195"')
      )
    })
    .join('')
  panel.innerHTML =
    wires + '<g id="loose"></g>' + devices + Object.entries(ports).map(socket).join('')
  $('#undo').disabled = !historyStack.length
  if (won) {
    if (!training && !done.includes(n)) {
      done.push(n)
      try {
        saves['braidboard.boards'] = JSON.stringify(done)
      } catch {}
    }
    msg.innerHTML =
      '<b style="color:#76efd0">Circuit live!</b><button onclick="' +
      (n === levels.length - 1 ? 'boards()' : 'start(n+1)') +
      '">' +
      (n === levels.length - 1 ? 'Boards' : 'Next →') +
      '</button>'
  } else
    msg.textContent = selected
      ? 'Choose a lit socket. Scroll to follow longer routes.'
      : currentLab.tip
}
