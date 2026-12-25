let n = 0,
  nodes,
  edges,
  historyStack,
  solution,
  seed,
  ports,
  selected,
  drag,
  portrait,
  won,
  done = []
try {
  done = Array.isArray(readSave('braidboard.boards')) ? readSave('braidboard.boards') : []
} catch {}
let future = []
function start(i) {
  future = []
  if ($('dialog').open) $('dialog').close()
  coached = false
  focusKey = ''
  autoFit = false
  ratio = 1
  n = (i + levels.length) % levels.length
  enterBoard()
  let [title, tip, layout, answer, k = 0] = levels[n]
  currentLab = catalog[n - 9] || null
  $('#stage').classList.toggle('lab', !!currentLab)
  panel.style.cssText = ''
  if (currentLab) {
    nodes = currentLab.list
    solution = currentLab.links
    seed = {}
  } else {
    nodes = foundationNodes(layout)
    solution = answer.split(' ').map((x) => x.split('>'))
    seed = Object.fromEntries(solution.slice(0, k).map(([a, b]) => [b, a]))
  }
  edges = { ...seed }
  let resumed = false
  try {
    const saved = !training && JSON.parse(saves.getItem('braidboard.learn.' + n))
    if (saved && checkLearn(n, saved)) {
      let check = {}
      for (let [d, o] of Object.entries(saved).sort(
        (a, b) => nodes[parseInt(a[0])].l - nodes[parseInt(b[0])].l,
      )) {
        if (!/^\d+(\.[12])?$/.test(d) || typeof o !== 'string' || !/^\d+(\.1)?$/.test(o))
          throw Error()
        edges = check
        check = candidate(o, d)
        if (!check) throw Error()
      }
      edges = check
      resumed = true
    }
  } catch {
    edges = { ...seed }
  }
  historyStack = []
  drag = selected = null
  $('#count').style.color = currentLab?.law ? '#cdabff' : ''
  $('#count').textContent =
    (currentLab?.law ? 'VIOLET ' : currentLab ? 'WORKSHOP ' : 'BOARD ') +
    num(n) +
    ' / ' +
    levels.length.toString().padStart(2, '0')
  $('h1').textContent = title
  if (!training) $('#build').href = 'build.html#' + n
  draw()
  stage.scrollTo(0, 0)
  if (training) {
    lesson()
    return
  }
  if (!resumed && lessons[n + 1] && !done.includes(n)) lesson()
}
const input = (id, k) => (k ? id + '.1' : String(id))
// Connections run forward between columns. This gives evaluation a topological order.
function evaluate(e) {
  if (currentLab) return inspect(currentLab, e)
  return evaluateFoundation(nodes, e)
}
function candidate(o, d) {
  if (nodes[parseInt(o)].l >= nodes[parseInt(d)].l) return null
  let e = { ...edges, [d]: o }
  for (;;) {
    let { bad } = evaluate(e)
    if (bad.includes(d)) return null
    if (!bad.length) return e
    bad.forEach((k) => delete e[k])
  }
}
function commit(e) {
  if (JSON.stringify(edges) !== JSON.stringify(e)) {
    effect('click')
    future = []
    historyStack.push(edges)
    edges = e
  }
  selected = drag = null
  draw()
}
function reset() {
  commit({ ...seed })
}
function undo() {
  if (historyStack.length) {
    future.push(edges)
    edges = historyStack.pop()
  }
  selected = drag = null
  draw()
}
function redo() {
  if (future.length) {
    historyStack.push(edges)
    edges = future.pop()
    selected = drag = null
    draw()
  }
}
function remove(d) {
  let e = { ...edges }
  delete e[d]
  for (;;) {
    let { bad } = evaluate(e)
    if (!bad.length) break
    bad.forEach((k) => delete e[k])
  }
  commit(e)
}
function device(m, i, out) {
  let { kind: k, l, j, total, depth, code, type } = m
  let u = l / (depth - 1),
    v = j - (total - 1) / 2
  let x = portrait ? 210 + v * (total === 3 ? 137 : 204) : 83 + 921 * u,
    y = portrait ? 46 + (depth === 5 ? 528 : 436) * u : 197 + v * (total === 3 ? 134 : 206)
  let dual = k === '+' || k === '-'
  let w = portrait ? (k === 's' ? 116 : 172) : dual ? 198 : k === 's' ? 110 : 160
  let h = portrait ? (k === 't' ? 100 : k === 's' ? 68 : 76) : 108
  let live = k === 't' ? !!edges[i] : !!out[i]
  let body =
    rect(-w / 2, -h / 2 + 6, w, h, 19, '#080d15') +
    rect(-w / 2, -h / 2, w, h, 19, 'url(#metal)', '#536074') +
    rect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 15, '#1b2431', '#131b26')
  let ink = '#b7c6da'
  const print = (x, y, str, size = 12, c = '#d2ddec') =>
    `<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-family="monospace" font-size="${size}" font-weight="bold" letter-spacing="1">${str}</text>`
  let titleY = portrait ? (k === 's' ? 11 : k === 't' ? 39 : 16) : 39
  if (dual) {
    let join = k === '+',
      split = out[edges[i]]
    let signals = join
      ? [out[edges[i]], out[edges[i + '.1']]]
      : split
        ? parse(split).map(encode)
        : []
    let cx = portrait ? 0 : join ? 26 : -26,
      cy = portrait ? 0 : -9
    body += rect(cx - 45, cy - 20, 90, 40, 20, '#101721', '#8496ae')
    for (let j = 0; j < 2; j++) {
      let t = signals[j],
        pos = cx + (j ? 21 : -21)
      body += t ? core(t, pos, cy, colors[t] ? 15 : 16) : print(pos, cy + 5, j ? 'R' : 'L', 16)
      body += print(
        portrait ? (j ? 62 : -62) : join ? -53 : 53,
        portrait ? 4 : j ? 31 : -23,
        portrait ? (j ? 'R' : 'L') : j ? 'RIGHT' : 'LEFT',
        portrait ? 14 : 12,
        colors[t] || '#c4d4e9',
      )
    }
    if (portrait) titleY = join ? -21 : 29
  } else if (k === 'r') {
    let yy = portrait ? -5 : -9
    body +=
      core(code[0], -41, yy, portrait ? 16 : 19) +
      path(`M-11 ${yy}h22m-7 -7l7 7-7 7`, ink, 3) +
      core(code[1], 41, yy, portrait ? 16 : 19)
  } else if (k === 't') {
    body += core(
      type,
      portrait ? 0 : 4,
      portrait ? 4 : -9,
      colors[type] ? 23 : portrait ? 31 : 38,
    )
  } else
    body += path(
      'M3 -17L-10 2H0L-3 17L11 -3H1Z',
      colors[type] || ink,
      3,
      `transform="translate(0 -12) scale(${portrait ? 0.65 : 1})"`,
    )
  body += print(
    dual && !portrait ? (k === '+' ? 26 : -26) : 0,
    titleY,
    label[k].toUpperCase(),
    portrait ? (dual ? 10 : 11) : 13,
  )
  if (!dual || !portrait)
    body += circle(
      dual ? (portrait ? 0 : (k === '+' ? 1 : -1) * (w / 2 - 14)) : w / 2 - 14,
      dual && portrait ? (k === '+' ? 28 : -28) : -h / 2 + 14,
      3,
      live ? '#6bffcb' : '#495667',
    )
  for (let side of [-1, 1]) {
    if ((side < 0 && k === 's') || (side > 0 && k === 't')) continue
    let count = (side < 0 ? k === '+' : k === '-') ? 2 : 1
    for (let b = 0; b < count; b++) {
      let id = input(i, b),
        offset = (b - (count - 1) / 2) * (portrait ? 124 : 54)
      let t =
        side > 0 ? out[id] : out[edges[id]] || (k === 't' ? type : k === 'r' ? code[0] : null)
      ports[(side > 0 ? 'o' : 'd') + id] = {
        x: x + (portrait ? offset : (side * w) / 2),
        y: y + (portrait ? (side * h) / 2 : offset),
        t,
        id,
        active: side > 0 ? !!out[id] : !!edges[id],
        side,
      }
    }
  }
  return `<g data-machine="${i}" style="cursor:zoom-in" transform="translate(${x} ${y})">${body}</g>`
}
function socket([key, p]) {
  if (currentLab) {
    let { x, y, t, active, side, id } = p,
      c = colors[t] || palette[t[0]],
      m = nodes[parseInt(id)]
    let match = selected && (key === selected || (side < 0 && candidate(selected.slice(1), id)))
    let desc = m.name + ' ' + (side < 0 ? 'input ' : 'output ') + words(t)
    return (
      `<g class="port ${match ? 'match' : ''}" tabindex="0" role="button" aria-label="${desc}" data-key="${key}" transform="translate(${x} ${y})">` +
      circle(
        0,
        0,
        20,
        'none',
        `class="halo" stroke="${c}" stroke-width="2" stroke-dasharray="3 4"`,
      ) +
      circle(0, 0, 15, '#09101b', 'stroke="#576982" stroke-width="1.6"') +
      circle(0, 0, 11, active ? c : '#15202d', `stroke="${c}" stroke-width="2"`) +
      labText(
        0,
        5,
        active ? glyph[t[0]] || '•' : side < 0 ? '+' : '',
        15,
        active ? '#0a1221' : c,
      ) +
      circle(0, 0, 22, 'transparent') +
      '</g>'
    )
  }
  let { x, y, t, active, side, id } = p,
    c = colors[t] || '#c4d0e4',
    match = selected && (key === selected || (side < 0 && candidate(selected.slice(1), id)))
  let desc =
    label[nodes[parseInt(id)].kind] +
    ' ' +
    ((nodes[parseInt(id)].kind === '+' && side < 0) ||
    (nodes[parseInt(id)].kind === '-' && side > 0)
      ? id.includes('.')
        ? 'right '
        : 'left '
      : '') +
    (side < 0 ? 'input ' : 'output ') +
    describe(t)
  return (
    `<g class="port ${match ? 'match' : ''}" tabindex="0" role="button" aria-label="${desc}" data-key="${key}" transform="translate(${x} ${y})">` +
    circle(
      0,
      0,
      21,
      'none',
      `class="halo" stroke="${c}" stroke-width="2" stroke-dasharray="3 4"`,
    ) +
    circle(0, 0, 17, '#090e16', 'stroke="#485668" stroke-width="1.6"') +
    circle(0, 0, 13, '#131b26', `stroke="${t ? c : '#66748a'}" stroke-width="2"`) +
    (active
      ? core(t, 0, 0, colors[t] ? 11 : 10)
      : t
        ? core(t, 0, 0, 10)
        : path('M-4 0H4M0 -4V4', '#8595ad', 2)) +
    circle(0, 0, 24, 'transparent') +
    '</g>'
  )
}
function draw() {
  if (!training && !drag)
    try {
      if (JSON.stringify(edges) === JSON.stringify(seed)) saves.removeItem('braidboard.learn.' + n)
      else saves.setItem('braidboard.learn.' + n, JSON.stringify(edges))
    } catch {}
  $('#redo').disabled = !future.length
  renderBoard()
  fitPanel()
  coachStep()
  if (training) trainingUpdate()
  else boardStatus()
}
function renderBoard() {
  if (currentLab) return labDraw()
  portrait = $('#stage').clientWidth / $('#stage').clientHeight < 1.32
  panel.setAttribute(
    'viewBox',
    portrait ? (nodes[0].depth === 5 ? '0 -2 420 636' : '0 -2 420 542') : '0 -6 1100 407',
  )
  let { out, complete } = evaluate(edges)
  won = complete
  ports = {}
  let devices = nodes.map((m, i) => device(m, i, out)).join('')
  let wires = Object.entries(edges)
    .map(([d, o]) => cable(ports['o' + o], ports['d' + d], out[o]))
    .join('')
  panel.innerHTML =
    '<defs><linearGradient id="metal" x2="0" y2="1"><stop stop-color="#3b485c"/><stop offset="1" stop-color="#242d3c"/></linearGradient></defs>' +
    wires +
    '<g id="loose"></g>' +
    devices +
    Object.entries(ports).map(socket).join('')
  $('#undo').disabled = !historyStack.length
  if (won) {
    if (!training && !done.includes(n)) {
      done.push(n)
      try {
        saves['braidboard.boards'] = JSON.stringify(done)
      } catch {}
    }
    msg.innerHTML =
      '<b style="color:#77efd1">Circuit live!</b>' +
      (n === levels.length - 1
        ? '<button onclick="boards()">Boards ▦</button>'
        : '<button onclick="start(n+1)">Next board →</button>')
  } else if (!selected && !portrait && n === 0 && !out[4])
    msg.textContent = 'Braider · Top feeds the left side. Bottom feeds the right.'
  else if (
    !selected &&
    !portrait &&
    (n === 3 || n === 4 || n === 7 || n === 8) &&
    !Object.keys(edges).length
  )
    msg.textContent = 'Unbraider · Left comes out on top. Right comes out below.'
  else if (selected)
    msg.textContent = 'Connect to a highlighted input. Tap the output again to cancel.'
  else
    msg.textContent =
      n === 0 && out[4]
        ? out[4] === '(YG)'
          ? 'Now connect the braid to the Receiver.'
          : 'Put gold first and mint second. Tap an input to unplug it.'
        : levels[n][1]
}
function activate(key) {
  let p = ports[key]
  if (!p) return
  if (p.side > 0) {
    if (!p.active) {
      msg.textContent = 'Power this device first.'
      return
    }
    selected = selected === key ? null : key
    draw()
  } else if (selected) {
    let e = candidate(selected.slice(1), p.id)
    if (e) commit(e)
    else
      msg.textContent =
        currentLab && nodes[parseInt(p.id)].target && labState.deps[selected.slice(1)]?.size
          ? 'Open Test Feed. Seal its letter in a matching Forge.'
          : 'No match. Try a highlighted socket farther along the board.'
  } else if (p.active) remove(p.id)
  else msg.textContent = 'Start at a filled output port.'
}
function point(e) {
  return new DOMPoint(e.clientX, e.clientY).matrixTransform(panel.getScreenCTM().inverse())
}
function target(e) {
  return e.target.closest('[data-key]')?.dataset.key
}
// Inspect only genuine taps on the casing. A touch click may be retargeted
// to another case after the guided camera pans to the next socket.
let caseTap = null
panel.addEventListener('pointerdown', (e) => {
  const m = e.target.closest('[data-machine]')
  caseTap = m ? { id: m.dataset.machine, x: e.clientX, y: e.clientY, p: e.pointerId } : null
})
panel.addEventListener('pointerup', (e) => {
  const tap = caseTap
  caseTap = null
  if (
    tap &&
    tap.p === e.pointerId &&
    !drag &&
    !selected &&
    Math.hypot(tap.x - e.clientX, tap.y - e.clientY) < 6
  )
    scope(+tap.id)
})
panel.onpointerdown = (e) => {
  if (drag || e.button !== 0) return
  let key = target(e),
    p = ports[key]
  if (!p) {
    return
  }
  e.preventDefault()
  if ((p.side < 0 && selected) || !p.active) {
    activate(key)
    return
  }
  panel.setPointerCapture(e.pointerId)
  let old = selected
  selected = p.side > 0 ? key : 'o' + edges[p.id]
  drag = { key, old, origin: point(e), pointer: e.pointerId }
  draw()
}
panel.onpointermove = (e) => {
  if (!drag || drag.pointer !== e.pointerId) return
  let q = point(e)
  if (Math.hypot(q.x - drag.origin.x, q.y - drag.origin.y) > 6) drag.moved = true
  if (!drag.moved) return
  let nearest = 36
  drag.dest = null
  for (let p of Object.values(ports))
    if (p.side < 0) {
      let dist = Math.hypot(q.x - p.x, q.y - p.y)
      if (dist < nearest) {
        nearest = dist
        drag.dest = p
      }
    }
  let a = ports[selected]
  $('#loose').innerHTML = cable(a, drag.dest || q, a.t)
}
panel.onpointerup = (e) => {
  if (!drag || drag.pointer !== e.pointerId) return
  focusKey = ''
  let { key, old, moved, dest } = drag
  drag = null
  if (!moved) {
    selected = old
    activate(key)
    return
  }
  if (dest) {
    let result = candidate(selected.slice(1), dest.id)
    if (result) {
      if (key[0] === 'd' && key.slice(1) !== dest.id) {
        let before = edges
        edges = result
        let len = historyStack.length
        remove(key.slice(1))
        historyStack.length = len
        historyStack.push(before)
        draw()
      } else commit(result)
    } else {
      selected = null
      draw()
      effect('error')
      msg.textContent = 'That socket won’t take this signal.'
    }
  } else if (key[0] === 'd') remove(key.slice(1))
  else {
    selected = null
    draw()
  }
}
panel.onpointercancel = () => {
  selected = drag = null
  draw()
}
panel.onkeydown = (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    let key = target(e)
    activate(key)
    panel.querySelector('[data-key="' + key + '"]')?.focus()
  }
}
window.onkeydown = (e) => {
  if (!lobby.hidden) return
  if ($('dialog').open) return
  if (e.key === 'Escape') {
    selected = drag = null
    draw()
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault()
    e.shiftKey ? redo() : undo()
  }
}
function hint() {
  if (!training && !won) recordHint()
  selected = drag = null
  draw()
  if (won) return
  let [o, d] = solution.find(([o, d]) => edges[d] !== o)
  for (let key of ['o' + o, 'd' + d])
    panel.querySelector('[data-key="' + key + '"]').classList.add('match')
  if (currentLab) {
    let a = nodes[parseInt(o)],
      b = nodes[parseInt(d)]
    let unit = (m) => m.name + (m.tag ? ' ' + m.tag : '')
    msg.textContent =
      unit(a) +
      ' → ' +
      unit(b) +
      ' · input ' +
      (1 + Number(d.split('.')[1] || 0)) +
      '. Follow the marked ports.'
    panel
      .querySelector('[data-key="o' + o + '"]')
      .scrollIntoView({ block: 'nearest', inline: 'nearest' })
    return
  }
  msg.textContent =
    'Connect the two marked ports. ' +
    describe(ports['o' + o].t) +
    ' goes to the ' +
    label[nodes[parseInt(d)].kind] +
    '.'
}
function show(html) {
  $('article').innerHTML = html
  let d = $('dialog')
  if (!d.open) d.showModal()
  d.scrollTop = 0
}
new ResizeObserver(() => {
  if (!drag && nodes && lobby.hidden) draw()
}).observe(stage)
if (training) start(chapter.board - 1)
else if (location.hash && location.hash !== '#home')
  start(boardID(Number(location.hash.slice(1))) ? Number(location.hash.slice(1)) : 0)
else home()
