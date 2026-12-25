// Incomplete prefix trees are confined to the editor and preview.
// A path starts with its parameter number, followed by left/right turns.
const branches = {
  '&': ['Left core', 'Right core'],
  '|': ['Left option', 'Right option'],
  '>': ['Accepts', 'Produces'],
  '=': ['First end', 'Second end'],
}
const asks = {
  'Flux L': ['Right option'],
  'Flux R': ['Left option'],
  Forge: ['Test feed'],
  Reactor: ['Output'],
}
let picker
function choose(name, point, id = null) {
  const fields =
    asks[name] ||
    (laws[name]
      ? laws[name].signature.length === 2
        ? ['Signal A', 'Signal B']
        : ['Signal A']
      : [])
  if (!fields.length) return add(name, [], point)
  const m = id == null ? null : nodes[id]
  let args = m
    ? m.params?.slice() || [name === 'Forge' ? nodes[m.bind].type : m.type]
    : fields.map(() => '?')
  picker = { name, point, id, fields, args, at: '0', past: [], future: [] }
  paintEditor()
}
function editDevice(id) {
  let m = nodes[id]
  if (m.name === 'Test') m = state.items.find((a) => a.bind === id)
  choose(m.name, null, m.id)
}
function scan() {
  const slots = []
  function walk(t, key, role, trail) {
    slots.push({ t, key, role, trail: [...trail, role] })
    if (branches[t[0]])
      parts(t).forEach((child, k) => walk(child, key + k, branches[t[0]][k], [...trail, role]))
  }
  picker.args.forEach((s, i) => walk(s, String(i), picker.fields[i], []))
  return slots
}
function selectSlot(key) {
  picker.at = key
  paintEditor()
}
function saveStep() {
  return { args: picker.args.slice(), at: picker.at }
}
function travel(undo) {
  const { past, future } = picker
  let [from, to] = undo ? [past, future] : [future, past]
  if (!from.length) return
  to.push(saveStep())
  Object.assign(picker, from.pop())
  paintEditor()
}
function compose(token) {
  const { at, args, past, future } = picker
  function replace(t, path) {
    if (!path) {
      if (token === 'swap') {
        let [l, r] = parts(t)
        return t[0] + r + l
      }
      if (branches[token]) return token + (branches[t[0]] ? t.slice(1) : '??')
      return token
    }
    const child = parts(t)
    child[path[0]] = replace(child[path[0]], path.slice(1))
    return t[0] + child.join('')
  }
  const t = replace(args[at[0]], at.slice(1))
  if (t === args[at[0]]) return
  past.push(saveStep())
  future.length = 0
  args[at[0]] = t
  const holes = scan().filter((a) => a.t === '?')
  if (token !== '?' && holes.length)
    picker.at = (holes.find((a) => a.key.startsWith(at)) || holes[0]).key
  paintEditor()
}
// A full device is drawn as a template. Repeated letters point to the same tree.
// The underscore is an external wire, independent of editable fields.
function template(name) {
  if (laws[name]) return laws[name].signature('0', '1')
  return { Forge: '>0_', Reactor: '0', 'Flux L': '|_0', 'Flux R': '|0_' }[name]
}
function diagram(t, x, y, r, key = '', active = '', locked = '') {
  if (t === '0' || t === '1') return diagram(picker.args[+t], x, y, r, t, active, locked)
  if (t === '_')
    return locked
      ? diagram(locked, x, y, r)
      : labText(x, y + r * 0.17, 'IN', r * 0.49, '#a2afc2')
  const hit = key ? `data-path="${key}" style="cursor:pointer"` : ''
  let content
  if (t === '?')
    content =
      circle(
        x,
        y,
        r * 0.61,
        '#172938',
        'stroke="#90a9be" stroke-width="1.5" stroke-dasharray="4 3"',
      ) + labText(x, y + r * 0.22, '?', r * 0.69, '#c5d5ed')
  else if (t.length === 1) content = sig(t, x, y, r)
  else {
    const [a, b] = parts(t),
      op = t[0]
    let shape = rect(
      x - 1.48 * r,
      y - 0.83 * r,
      2.96 * r,
      1.66 * r,
      op === '&' ? r * 0.8 : r * 0.32,
      '#101925',
      palette[op],
    )
    if (op === '|') shape = shape.replace('/>', ' stroke-dasharray="5 3"/>')
    function sub(s, j) {
      let composite =
        branches[s[0]] ||
        ((s === '0' || s === '1') && picker.args[+s].length > 1) ||
        (s === '_' && locked.length > 1)
      return diagram(
        s,
        x + (j ? 1 : -1) * r * 0.78,
        y,
        r * (composite ? 0.39 : 0.75),
        key ? key + j : '',
        active,
        locked,
      )
    }
    content =
      shape + sub(a, 0) + labText(x, y + r * 0.23, glyph[op], r * 0.75, palette[op]) + sub(b, 1)
  }
  let ring = ''
  if (key && key === active) {
    ring =
      t.length === 1
        ? circle(x, y, r * 0.83, 'none')
        : rect(x - 1.52 * r, y - 0.88 * r, r * 3.04, r * 1.76, r * 0.33, 'none')
    ring = ring.replace('/>', ' stroke="#76f7d4" stroke-width="2.4" pointer-events="none"/>')
  }
  return '<g ' + hit + '>' + content + ring + '</g>'
}
function iconSignal(t) {
  return '<svg viewBox="-36 -22 72 44" aria-hidden="true">' + diagram(t, 0, 0, 22) + '</svg>'
}
function simulateEdit() {
  const { id, name, args } = picker
  if (id === null || args.some((t) => t.includes('?'))) return null
  let draft = JSON.parse(snapshot())
  let m = draft.items.find((x) => x.id === id)
  if (name === 'Forge') m = draft.items.find((x) => x.id === m.bind)
  if (laws[name]) m.params = args.slice()
  else m.type = args[0]
  const removed = []
  for (;;) {
    let errors = derive(spec, draft).errors
    let bad = Object.keys(errors)
    if (!bad.length) return { draft, removed }
    for (let key of bad) {
      if (draft.links[key] == null) throw Error('A connection could not be checked.')
      const src = nodes[parseInt(draft.links[key])],
        dest = nodes[parseInt(key)]
      removed.push(
        src.name + ' → ' + dest.name + ' · input ' + (1 + Number(key.split('.')[1] || 0)),
      )
      delete draft.links[key]
    }
  }
}
function acceptSignal() {
  const { name, args, id, point } = picker
  if (args.some((t) => t.includes('?'))) return
  if (id === null) return add(name, args, point)
  let before = snapshot()
  state = simulateEdit().draft
  closeBox()
  update(before)
}
function paintEditor() {
  const { name, args, fields, id, at, past, future } = picker
  const slots = scan(),
    selectedPart = slots.find((s) => s.key === at),
    missing = slots.filter((s) => s.t === '?').length
  let fixed = id === null ? '' : labState.values[id]?.[0]?.t || ''
  const current = selectedPart.t
  const nameOf = (t) => (t === '?' ? 'Choose' : tech[t[0]] || layerName(t))
  const scheme = template(name)

  let affected,
    problem = ''
  try {
    affected = simulateEdit()
  } catch (e) {
    problem = e.message
  }
  if (affected) fixed = derive(spec, affected.draft).values[id]?.[0]?.t || ''
  else if (name === 'Forge' && missing) fixed = ''
  const preview = picker.focus
    ? diagram(current, 0, 0, 91, at, at)
    : diagram(scheme, 0, 0, 91, '', at, fixed)
  const changed = affected?.removed || []
  const note =
    scheme.includes('_') && !fixed
      ? 'IN fills when you wire the device.'
      : laws[name]
        ? 'Matching outlines change together.'
        : 'The outline marks your selection.'
  const row = ({ key, role, t }) =>
    `<button data-path="${key}" aria-pressed="${key === at}" class="branch ${t === '?' ? 'vacant' : ''}" style="--depth:${Math.min(6, key.length - 1)}">${iconSignal(t)}<span>${role}</span><b>${nameOf(t)}</b></button>`
  const paletteKeys = [R, B, G, Y, V, '&', '>', '|', '=']
  const pending = missing > 0 || problem
  show(`<div id="editor">
 <small>${id === null ? 'CONFIGURE' : 'EDIT'} · ${missing ? missing + ' OPEN' : 'READY'}</small>
 <h2>${name}${id !== null && nodes[id].tag ? ' ' + nodes[id].tag : ''}</h2>
 <div class="work">
 <div class="assembly">
 <div class="viewport"><svg viewBox="-152 -92 304 184" aria-label="Live ${name} preview">${preview}</svg></div>
 <div class="magnify"><span>${picker.focus ? 'Selected part' : note}</span><button onclick="picker.focus=!picker.focus;paintEditor()">${picker.focus ? 'Show all' : 'Enlarge part'}</button></div>
 <div class="branchlist" aria-label="Signal parts">${slots.map(row).join('')}</div>
 </div>
 <div class="controls">
 <div class="trail" aria-live="polite">${selectedPart.trail.join(' › ')}</div>
 <div class="picker">${paletteKeys.map((t) => `<button title="${nameOf(t)}" aria-pressed="${current[0] === t}" onclick="compose('${t}')">${iconSignal(tech[t] ? t + 'RB' : t)}${nameOf(t)}</button>`).join('')}</div>
 <div class="revisions">
 <button onclick="travel(true)" ${past.length ? '' : 'disabled'}>Undo</button>
 <button onclick="travel(false)" ${future.length ? '' : 'disabled'}>Redo</button>
 <button onclick="compose('swap')" ${branches[current[0]] ? '' : 'disabled'}>Swap</button>
 <button onclick="compose('?')" ${current === '?' ? 'disabled' : ''}>Clear</button>
 </div>
 <div class="subnote">${branches[current[0]] ? 'Swap reverses these two parts. Choosing a single core replaces both.' : 'Tap a row to revisit it. Build compound signals one part at a time.'}</div>
 </div></div>
 ${changed.length ? `<details class="lost" open><summary>${changed.length} wire${changed.length === 1 ? '' : 's'} will disconnect</summary>${changed.join('<br>')}</details>` : ''}
 <div class="decide"><button onclick="closeBox()">Cancel</button><button class="go" onclick="acceptSignal()" ${pending ? 'disabled' : ''}>${problem || (missing ? 'Fill ' + missing + ' more' : id === null ? 'Place ' + name : changed.length ? 'Apply & disconnect' : 'Apply changes')}</button></div>
 </div>`)
  const tree = $('.branchlist'),
    active = $('.branch[aria-pressed=true]')
  tree.scrollTop = active.offsetTop - tree.clientHeight / 2 + active.offsetHeight / 2
  $('#editor').onclick = (e) => {
    const hit = e.target.closest('[data-path]')
    if (hit) selectSlot(hit.dataset.path)
  }
}
document.addEventListener('keydown', (e) => {
  if (
    !$('dialog').open ||
    !$('#editor') ||
    !(e.ctrlKey || e.metaKey) ||
    e.key.toLowerCase() !== 'z'
  )
    return
  e.preventDefault()
  travel(!e.shiftKey)
})

// Derive pictures for unpowered outputs without treating them as live wires.
function pendingShape(m, ins) {
  const [a, b, c] = ins
  switch (m.name) {
    case 'Braider':
      return and(a || '?', b || '?')
    case 'Flux L':
      return flux(a || '?', m.type)
    case 'Flux R':
      return flux(m.type, a || '?')
    case 'Forge':
      return to(state.items.find((t) => t.id === m.bind).type, a || '?')
    case 'Driver':
      return a ? parts(a)[1] : null
    case 'Coupler':
      return a ? '=' + a.slice(1) : b ? iff(...parts(b).reverse()) : '=?' + '?'
    case 'Switchboard':
      return b || c ? parts(b || c)[1] : null
    default:
      return null
  }
}
function previewInputs(m) {
  const expected = labState.values[m.id].map((a) => a?.t)
  const shape = pendingShape(m, expected)
  if (!shape || labState.out[m.id]) return
  $('article h2').insertAdjacentHTML(
    'afterend',
    `<svg class="big" viewBox="-152 -92 304 184">${diagram(shape, 0, 0, 91)}</svg><p>Output preview · ${shape.includes('?') ? 'Question marks fill as you wire the inputs.' : 'Connect the remaining inputs to activate it.'}</p>`,
  )
}

// Walk actual connections independently of the order of devices on screen.
let trace = []
function traceInputs(m) {
  const html = m.ins
    .map((_, j) => {
      const source = state.links[pin(m, j)]
      if (source == null) return ''
      const upstream = nodes[parseInt(source)]
      return `<button class="trace" onclick="followWire(${upstream.id})">${iconSignal(labState.out[source].t)}<span>Input ${j + 1} from ${upstream.name} ${upstream.tag || ''}</span><em>←</em></button>`
    })
    .join('')
  if (html) $('article').insertAdjacentHTML('beforeend', '<h3>FOLLOW A WIRE BACK</h3>' + html)
  if (trace.length > 1) {
    const from = nodes[trace.at(-2)]
    $('article h2').insertAdjacentHTML(
      'afterend',
      `<button onclick="returnWire()">Return to ${from.name} ${from.tag || ''} →</button>`,
    )
  }
}
function followWire(id) {
  trace.push(id)
  inspectCase(id, true)
}
function returnWire() {
  trace.pop()
  inspectCase(trace.at(-1), true)
}
