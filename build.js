'use strict'
let n,
  spec,
  state,
  nodes,
  ports,
  selected,
  portrait,
  won,
  gesture,
  undoStates = [],
  redoStates = [],
  width,
  height
const toolsList = Object.keys(machines).filter(
  (k) => !['Source', 'Receiver', 'Test'].includes(k),
)
const rackIcons = {
  Braider: '⤨',
  Unbraider: '⫯',
  Driver: '›',
  Forge: '◇',
  'Flux L': '◐',
  'Flux R': '◑',
  Reactor: '◎',
  Switchboard: '⑂',
  Coupler: '↔',
  Release: '⇄',
}
const closeBox = () => $('dialog').close()
function show(html) {
  $('article').innerHTML = html
  if (!$('dialog').open) $('dialog').showModal()
  $('dialog').scrollTop = 0
}
function fresh() {
  let items = [],
    supply = spec.supply,
    goals = spec.goals
  let vertical = stage.clientWidth < 680
  let W = vertical ? Math.max(460, supply.length * 198) : 1120,
    H = vertical ? 740 : Math.max(520, supply.length * 134)
  function line(arr, isGoal) {
    arr.forEach((type, i) => {
      let x = vertical ? W / 2 + 196 * (i - (arr.length - 1) / 2) : isGoal ? W - 114 : 114
      let y = vertical ? (isGoal ? H - 80 : 80) : H / 2 + 134 * (i - (arr.length - 1) / 2)
      items.push({
        id: items.length,
        name: isGoal ? 'Receiver' : 'Source',
        x,
        y,
        type,
        fixed: true,
      })
    })
  }
  line(supply, false)
  line(goals, true)
  return { items, links: {}, next: items.length, vertical, W, H }
}
function snapshot() {
  return JSON.stringify(state)
}
function loadBoard(i) {
  n = ((i % 40) + 40) % 40
  enterBoard()
  spec = challenge(n)
  closeBox()
  state = fresh()
  selected = gesture = null
  undoStates = []
  redoStates = []
  try {
    let stored = !training && JSON.parse(saves['braidboard.build.' + n])
    if (stored && checkBuildSave(n, stored)) {
      derive(spec, stored)
      state = stored
    }
  } catch {}
  portrait = state.vertical
  if (!training) $('#build').href = 'index.html#' + n
  $('#count').textContent = 'BUILD  ' + num(n) + ' / 40'
  $('h1').textContent = spec.title
  $('#tray').innerHTML = [...(spec.law ? [spec.law] : []), ...toolsList]
    .map(
      (name) =>
        `<button data-tool="${name}" class="${name === spec.law ? 'violet' : ''}"><b>${rackIcons[name] || '✧'}</b>${name}</button>`,
    )
    .join('')
  ratio = 0
  render()
  stage.scrollTo(0, 0)
}
function save() {
  if (training) return
  try {
    saves['braidboard.build.' + n] = snapshot()
    if (won) saves['braidboard.live.' + n] = '1'
  } catch {}
}
function update(before) {
  if (JSON.stringify(JSON.parse(before).links) !== JSON.stringify(state.links) && !won)
    effect('click')
  if (before !== snapshot()) {
    undoStates.push(before)
    if (undoStates.length > 120) undoStates.shift()
    redoStates = []
  }
  selected = null
  render()
  save()
}
function restore(from, toStack) {
  if (!from.length) return
  toStack.push(snapshot())
  state = JSON.parse(from.pop())
  ratio = 0
  selected = null
  render()
  save()
}
function back() {
  restore(undoStates, redoStates)
}
function forward() {
  restore(redoStates, undoStates)
}
function clearBoard() {
  let old = snapshot()
  state = fresh()
  portrait = state.vertical
  ratio = 0
  update(old)
}
function helpBuild() {
  show(`<small>BUILD / WORKBENCH</small><h2>Start with the goal</h2>
 <p>Tap the Receiver and open its signal. Build a cable that matches it. Tap or drag parts from the tray. Scroll the tray for more. Move a case by dragging it, or tap it to inspect or remove it. The tray is reusable. Inputs are numbered in wiring order.</p>
 <p>Connect a filled output to a + socket. Tap both ends or drag. Tap a connected input to unplug it. You can draw again from any output. Tidy sorts your existing parts by connection order. The board grows when you move parts toward the right or bottom.</p>
 <p>Read inputs from ${portrait ? 'left to right' : 'top to bottom'}. Driver takes a cartridge first, then its feed. It also runs Nullifiers. Switchboard takes Flux, left route, right route. Coupler takes opposite routes.</p>
 <p>Forge adds a matching Test. Pick the borrowed signal and feed your result into the Forge. Flux loaders ask for the unused option. Reactor asks for its output. Choose a compound shape to fill in its two parts.</p>
 ${spec.law ? '<p>The violet part is ' + spec.law + '. ' + captions[spec.law] + ' Choose the signal types when you add it.</p>' : ''}
 <p>In the signal editor, tap any row or outlined part to change it. Swap reverses the selected pair. A question mark is an unfinished choice. IN is supplied by a wire. Tap a placed device and choose Edit to revise its settings. In Scope, follow a connected input back to the part that supplied it.</p>
 <p>Learn opens the guided version. The two layouts save separately when local storage is available.</p><button class="go" onclick="closeBox()">Back to the board</button>`)
}
function freePlace(x, y) {
  x = Math.max(114, Math.round(x / 12) * 12)
  y = Math.max(80, Math.round(y / 12) * 12)
  // Prefer nearby empty positions on the visible workbench.
  let spaces = []
  for (let i = -6; i <= 6; i++)
    for (let j = -6; j <= 6; j++) {
      let px = x + i * 220,
        py = y + j * 154
      if (
        px < 110 ||
        py < 78 ||
        state.items.some((m) => Math.abs(m.x - px) < 207 && Math.abs(m.y - py) < 148)
      )
        continue
      spaces.push({
        x: px,
        y: py,
        score: i * i + j * j + (px > width - 108 || py > height - 76 ? 60 : 0),
      })
    }
  if (spaces.length) {
    let { x, y } = spaces.sort((a, b) => a.score - b.score)[0]
    return { x, y }
  }
  return { x: width + 120, y: 100 }
}
function add(name, params, point) {
  let before = snapshot()
  function create(name, x, y, extra) {
    let m = { name, id: state.next++, ...freePlace(x, y), ...extra }
    state.items.push(m)
    return m
  }
  let { x, y } = point
  if (name === 'Forge') {
    let i = 0,
      tag
    do {
      tag = String.fromCharCode(65 + (i % 26)) + (i >= 26 ? Math.floor(i / 26) : '')
      i++
    } while (state.items.some((m) => m.tag === tag))
    let t = create('Test', x - (portrait ? 0 : 119), y - (portrait ? 78 : 0), {
      type: params[0],
      tag,
    })
    create('Forge', x + (portrait ? 0 : 119), y + (portrait ? 78 : 0), { tag, bind: t.id })
  } else create(name, x, y, spec.law === name ? { params } : { type: params[0] })
  closeBox()
  update(before)
  let m = state.items.at(-1)
  let node = panel.querySelector('[data-part="' + m.id + '"]')
  node.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}
function prune() {
  for (;;) {
    let errors = derive(spec, state).errors
    if (!Object.keys(errors).length) break
    for (let d in errors) delete state.links[d]
  }
}
function discard(id) {
  let old = snapshot(),
    m = nodes[id]
  let ids = new Set(
    state.items.filter((a) => a.id === id || (a.tag && a.tag === m.tag)).map((a) => a.id),
  )
  state.items = state.items.filter((a) => !ids.has(a.id))
  for (let d in state.links)
    if (ids.has(parseInt(d)) || ids.has(parseInt(state.links[d]))) delete state.links[d]
  prune()
  closeBox()
  update(old)
}
function trial(o, d) {
  let links = { ...state.links, [d]: o }
  try {
    let r = derive(spec, { ...state, links })
    return r.errors[d] || Object.values(r.errors)[0] || ''
  } catch (err) {
    return err.message
  }
}
function link(o, d) {
  let error = trial(o, d)
  if (error) {
    effect('error')
    msg.textContent = error
    return
  }
  let old = snapshot()
  state.links[d] = o
  update(old)
}
function tap(key) {
  let p = ports[key]
  if (p.side === 1) {
    if (!p.active) {
      msg.textContent = captions[nodes[parseInt(p.id)].name] || 'Fill the inputs first.'
      return
    }
    selected = selected === key ? null : key
    render()
  } else if (selected) link(selected.slice(1), p.id)
  else if (p.active) {
    let old = snapshot()
    delete state.links[p.id]
    prune()
    update(old)
  } else msg.textContent = 'Tap a filled output first.'
}
function render() {
  let r = derive(spec, state)
  portrait = state.vertical
  currentLab = r.board
  labState = { ...r, deps: {} }
  won = r.complete
  width = Math.max(state.W, ...state.items.map((m) => m.x + 114))
  height = Math.max(state.H, ...state.items.map((m) => m.y + 80))
  panel.setAttribute('viewBox', `0 0 ${width} ${height}`)
  ports = {}
  nodes = []
  const cases = state.items
    .map((m) => {
      let id = m.id,
        active = m.name === 'Receiver' ? !!r.values[id][0] : !!r.out[id]
      let [ni, no] = machines[m.name] || [0, 1]
      let ins = r.values[id].map((a) => a?.t),
        outputs = Array.from({ length: no }, (_, j) => r.out[pin(m, j)]?.t)
      if (m.name === 'Receiver' || m.name === 'Reactor')
        ins[0] = m.name === 'Receiver' ? m.type : V
      if (m.name === 'Driver' && ins[0]) ins[1] = parts(ins[0])[0]
      if (m.name === 'Reactor') outputs[0] = m.type
      let pending =
        !r.out[id] &&
        pendingShape(
          m,
          r.values[id].map((a) => a?.t),
        )
      let free = [...(r.out[id]?.free || [])].map(
        (k) => state.items.find((a) => a.id === k).tag,
      )
      labState.deps[id] = r.out[id]?.free
      nodes[id] = { ...m, ins, outputs }
      let trim = m.tag
        ? '#f1c876'
        : laws[m.name]
          ? '#cc9bff'
          : m.name === 'Receiver'
            ? '#70e7c5'
            : '#627489'
      let body =
        rect(-85, -51, 170, 108, 18, '#080d15') +
        rect(
          -85,
          -54,
          170,
          108,
          18,
          laws[m.name] ? '#302343' : m.tag ? '#2c2926' : '#1e2837',
          trim,
        )
      let title = (m.name === 'Driver' && outputs[0] === V ? 'Nullifier' : m.name).toUpperCase()
      body += labText(
        !portrait && ni === 3 ? 17 : 0,
        portrait ? (ni && no ? 4 : ni ? 40 : -30) : -32,
        title + (m.tag ? ' ' + m.tag : ''),
        12,
        m.tag || laws[m.name] ? trim : '#dae5f2',
      )
      body += circle(71, portrait ? 0 : -38, 3, active ? '#6affcc' : '#617083')
      if (free.length && !m.tag)
        body += labText(portrait ? -62 : 0, portrait ? 4 : 45, free.join(''), 10, '#ffd489')
      let solo = !ni || !no
      for (let side of [-1, 1]) {
        let arr = side < 0 ? ins : outputs
        arr.forEach((t, k) => {
          let shift = (k - (arr.length - 1) / 2) * (portrait ? 54 : 40)
          let dx = portrait ? shift : side * 85,
            dy = portrait ? side * 54 : shift
          let key = pin(m, k),
            connected = side < 0 ? state.links[key] != null : !!r.out[key]
          ports[(side < 0 ? 'd' : 'o') + key] = {
            id: key,
            x: m.x + dx,
            y: m.y + dy,
            side,
            t,
            active: connected,
          }
          let sx = solo ? 0 : portrait ? shift : side * 39,
            sy = solo
              ? portrait
                ? side * 3
                : 7
              : portrait
                ? side * 26
                : arr.length === 3
                  ? shift * 0.79 + 6
                  : shift + 9
          if (t) body += sig(t, sx, sy, solo ? 31 : portrait ? 15 : 17)
          else if (side > 0 && pending)
            body += '<g opacity="0.76">' + diagram(pending, sx, sy, portrait ? 15 : 17) + '</g>'
          else if (side < 0)
            body += labText(
              sx,
              sy + 4,
              m.name === 'Braider' ? (k ? 'R' : 'L') : String(k + 1),
              13,
              '#92a8be',
            )
          else body += labText(sx, sy + 4, '·', 20, '#94a6be')
        })
      }
      return `<g data-part="${id}" transform="translate(${m.x} ${m.y})">${body}</g>`
    })
    .join('')
  let lines = Object.entries(state.links)
    .map(([d, o]) => cable(ports['o' + o], ports['d' + d], r.out[o].t))
    .join('')
  let ends = Object.entries(ports)
    .map(([key, p]) => {
      let color = p.t ? colors[p.t] || palette[p.t[0]] : '#a4b5cd'
      let match =
        selected && (key === selected || (p.side < 0 && !trial(selected.slice(1), p.id)))
      return (
        `<g class="port ${match ? 'beacon' : ''}" data-key="${key}" role="button" tabindex="0" aria-label="${nodes[parseInt(p.id)].name} ${p.side > 0 ? 'output' : 'input'} ${p.t ? words(p.t) : ''}" transform="translate(${p.x} ${p.y})">` +
        circle(0, 0, 18, 'none', 'class="halo"') +
        circle(0, 0, 15, '#0b121c', 'stroke="#647489"') +
        circle(0, 0, 11, p.active ? color : '#16212e', `stroke="${color}" stroke-width="2"`) +
        labText(
          0,
          5,
          p.active ? glyph[p.t[0]] || '•' : p.side < 0 ? '+' : '',
          15,
          p.active ? '#101721' : color,
        ) +
        circle(0, 0, 20, 'transparent') +
        '</g>'
      )
    })
    .join('')
  panel.innerHTML = lines + cases + '<g id="preview"></g>' + ends
  $('#back').disabled = !undoStates.length
  $('#forward').disabled = !redoStates.length
  if (won)
    msg.innerHTML = '<b>Circuit live!</b><button onclick="loadBoard(n+1)">Next →</button>'
  else
    msg.textContent = selected
      ? 'Choose a ringed input. Tap the output again to cancel.'
      : 'Add parts below. Drag cases to move them or tap to inspect.'
  fitPanel()
  if (training) trainingUpdate()
  else boardStatus()
}
function loc(e) {
  return new DOMPoint(e.clientX, e.clientY).matrixTransform(panel.getScreenCTM().inverse())
}
function midpoint() {
  let r = stage.getBoundingClientRect()
  return loc({ clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 })
}
function inspectCase(i, following = false) {
  if (!following) trace = [i]
  scope(i)
  let m = nodes[i]
  previewInputs(m)
  if (m.tag || asks[m.name] || laws[m.name]) {
    $('article h2').insertAdjacentHTML(
      'afterend',
      `<button class="go" onclick="editDevice(${i})">Edit ${m.tag ? 'Test feed' : 'signal'} →</button>`,
    )
  }
  if (m.type && !m.fixed && m.name !== 'Test')
    $('article').insertAdjacentHTML('beforeend', '<p>Configured with ' + words(m.type) + '</p>')
  traceInputs(m)
  if (!m.fixed)
    $('article').insertAdjacentHTML(
      'beforeend',
      `<button style="color:#ff95a5" onclick="discard(${i})">Remove ${m.tag ? 'Test and Forge' : m.name}</button>`,
    )
}
function begin(e) {
  if (gesture || e.button !== 0) return
  let target = e.target.closest('[data-key],[data-part],[data-tool]')
  if (!target) return
  const { key, part, tool } = target.dataset

  e.stopPropagation()
  e.preventDefault()
  gesture = {
    key,
    part,
    tool,
    id: e.pointerId,
    start: loc(e),
    x: e.clientX,
    y: e.clientY,
    before: snapshot(),
  }
  if (part) gesture.original = { ...nodes[part] }
  if (key && ports[key].side === 1 && ports[key].active) {
    gesture.last = selected
    selected = key
    render()
  }
}
panel.addEventListener('pointerdown', begin)
$('#tray').addEventListener('pointerdown', begin)
$('#tray').addEventListener('click', (e) => {
  let b = e.target.closest('button')
  if (b && (!e.detail || Date.now() - lastTool > 500)) choose(b.dataset.tool, midpoint())
})
let lastTool = 0
window.addEventListener('pointermove', (e) => {
  let g = gesture
  if (!g || g.id !== e.pointerId) return
  if (Math.hypot(e.clientX - g.x, e.clientY - g.y) > 5) g.moved = true
  if (!g.moved) return
  let q = loc(e)
  if (g.part) {
    let m = state.items.find((a) => a.id === +g.part)
    m.x = Math.max(110, Math.round((g.original.x + q.x - g.start.x) / 8) * 8)
    m.y = Math.max(78, Math.round((g.original.y + q.y - g.start.y) / 8) * 8)
    render()
  } else if (g.key && selected && g.key === selected) {
    let a = ports[g.key]
    $('#preview').innerHTML = cable(a, q, a.t)
  } else if (g.tool)
    $('#preview').innerHTML =
      rect(q.x - 72, q.y - 32, 144, 64, 16, '#193939', '#6ee4c4') +
      labText(q.x, q.y + 4, g.tool)
})
window.addEventListener('pointerup', (e) => {
  let g = gesture
  if (!g || g.id !== e.pointerId) return
  gesture = null
  let q = loc(e)
  if (g.tool) {
    lastTool = Date.now()
    render()
    choose(
      g.tool,
      g.moved && q.x > 0 && q.y > 0 && q.x < width && q.y < height ? q : midpoint(),
    )
    return
  }
  if (g.part) {
    if (!g.moved) return inspectCase(+g.part)
    let m = state.items.find((a) => a.id === +g.part)
    if (
      state.items.some((a) => a !== m && Math.abs(a.x - m.x) < 191 && Math.abs(a.y - m.y) < 126)
    ) {
      state = JSON.parse(g.before)
      render()
      msg.textContent = 'Leave room between cases.'
      return
    }
    update(g.before)
    return
  }
  if (!g.moved) {
    if ('last' in g) selected = g.last
    tap(g.key)
    return
  }
  if (g.key === selected) {
    let dest = Object.values(ports)
      .filter((p) => p.side < 0)
      .sort((a, b) => Math.hypot(q.x - a.x, q.y - a.y) - Math.hypot(q.x - b.x, q.y - b.y))[0]
    render()
    if (dest && Math.hypot(q.x - dest.x, q.y - dest.y) < 32) link(g.key.slice(1), dest.id)
  }
})
window.onpointercancel = () => {
  if (gesture) {
    state = JSON.parse(gesture.before)
    gesture = null
    selected = null
    render()
  }
}
window.onkeydown = (e) => {
  if (!lobby.hidden) return
  if ($('dialog').open) return
  if (e.key === 'Escape') {
    selected = null
    render()
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault()
    e.shiftKey ? forward() : back()
  }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.key) {
    e.preventDefault()
    tap(e.target.dataset.key)
  }
}
new ResizeObserver(() => {
  if (!gesture && state) fitPanel()
}).observe(stage)
if (location.hash === '#home' && !training) home()
else
  loadBoard(
    training
      ? chapter.board - 1
      : boardID(Number(location.hash.slice(1)))
        ? Number(location.hash.slice(1))
        : 0,
  )
if (training) buildIntro()

// Rank only the player's graph. No access to the lesson's layout or solution.
function tidy() {
  const before = snapshot(),
    memo = new Map()
  function rank(m) {
    if (memo.has(m.id)) return memo.get(m.id)
    let r = m.fixed || m.name === 'Test' || laws[m.name] ? 0 : 1
    for (let k = 0; k < (machines[m.name]?.[0] || 0); k++) {
      let o = state.links[pin(m, k)]
      if (o != null) r = Math.max(r, 1 + rank(nodes[parseInt(o)]))
    }
    memo.set(m.id, r)
    return r
  }
  let heightRank =
    Math.max(1, ...state.items.filter((m) => m.name !== 'Receiver').map(rank)) + 1
  let groups = Array.from({ length: heightRank + 1 }, () => [])
  state.items.forEach((m) => groups[m.name === 'Receiver' ? heightRank : rank(m)].push(m))
  // Within each rank, order supplies by the sockets they feed.
  for (let k = groups.length - 2; k >= 0; k--) {
    const cost = (m) => {
      const clients = Object.entries(state.links).filter(([, id]) => parseInt(id) === m.id)
      return clients.length
        ? clients.reduce((sum, [key]) => {
            const target = nodes[parseInt(key)]
            const row = groups[target.name === 'Receiver' ? heightRank : rank(target)]
            return (
              sum +
              (row.findIndex((a) => a.id === target.id) + Number(key.split('.')[1] || 0) / 4) /
                row.length
            )
          }, 0) / clients.length
        : 2
    }
    groups[k].sort((a, b) => cost(a) - cost(b))
  }
  let lanes = Math.max(...groups.map((a) => a.length))
  portrait = state.vertical = stage.clientWidth < 680
  state.W = portrait ? Math.max(440, lanes * 208) : Math.max(800, (heightRank + 1) * 258)
  state.H = portrait ? Math.max(560, (heightRank + 1) * 192) : Math.max(330, lanes * 150)
  groups.forEach((row, k) =>
    row.forEach((m, i) => {
      m.x = portrait
        ? state.W / 2 + (i - (row.length - 1) / 2) * 208
        : ((k + 0.5) * state.W) / groups.length
      m.y = portrait
        ? ((k + 0.5) * state.H) / groups.length
        : state.H / 2 + (i - (row.length - 1) / 2) * 150
    }),
  )
  ratio = 0
  update(before)
}
