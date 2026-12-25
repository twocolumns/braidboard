// Each expression has a canonical prefix encoding. No truth tables.
const R = 'R',
  B = 'B',
  G = 'G',
  Y = 'Y',
  V = 'V'
const and = (a, b) => '&' + a + b,
  flux = (a, b) => '|' + a + b,
  to = (a, b) => '>' + a + b,
  no = (a) => to(a, V),
  iff = (a, b) => '=' + a + b
function parts(t) {
  let i = 1
  function take() {
    let start = i
    if ('&|>='.includes(t[i++])) {
      take()
      take()
    }
    return t.slice(start, i)
  }
  return [take(), take()]
}
const ops = { '&': ' /\\ ', '|': ' \\/ ', '>': ' -> ', '=': ' <-> ' }
function formula(t) {
  if (t === V) return 'False'
  if (t.length === 1) return t
  let [a, b] = parts(t)
  if (t[0] === '>' && b === V) return '(~' + formula(a) + ')'
  return '(' + formula(a) + ops[t[0]] + formula(b) + ')'
}
const laws = {
  Oracle: {
    signature: (p) => flux(p, no(p)),
    rocq: 'forall P : Prop, P \\/ ~P',
    title: 'Excluded middle',
  },
  Rebound: {
    signature: (p, q) => to(to(to(p, q), p), p),
    rocq: 'forall P Q : Prop, ((P -> Q) -> P) -> P',
    title: 'Peirce',
  },
  Thaw: {
    signature: (p) => to(no(no(p)), p),
    rocq: 'forall P : Prop, ~~P -> P',
    title: 'Double negation elimination',
  },
  Breaker: {
    signature: (p, q) => to(no(and(no(p), no(q))), flux(p, q)),
    rocq: 'forall P Q : Prop, ~(~P /\\ ~Q) -> P \\/ Q',
    title: 'De Morgan',
  },
  Forklift: {
    signature: (p, q) => to(to(p, q), flux(no(p), q)),
    rocq: 'forall P Q : Prop, (P -> Q) -> ~P \\/ Q',
    title: 'Implication to disjunction',
  },
  Encore: {
    signature: (p) => to(to(no(p), p), p),
    rocq: 'forall P : Prop, (~P -> P) -> P',
    title: 'Consequentia mirabilis',
  },
}
const catalog = []
function board(title, tip, build) {
  let list = [],
    links = [],
    law = null
  function put(name, inputs, outputs, term, extra = {}) {
    let id = list.length,
      ins = inputs.map((a) => a.type)
    let l = inputs.length ? 1 + Math.max(...inputs.map((a) => list[a.id].l)) : 0
    inputs.forEach((a, j) => links.push([a.key, id + (j ? '.' + j : '')]))
    list.push({ name, kind: 'lab', ins, outputs, term, id, l, ...extra })
    let wires = outputs.map((type, j) => ({ type, key: id + (j ? '.' + j : ''), id }))
    return wires.length === 1 ? wires[0] : wires
  }
  const assert = (b) => {
    if (!b) throw Error(title)
  }
  const src = (t) => put('Source', [], [t], null, { source: true })
  function test(t) {
    return put('Test', [], [t], null, { test: true })
  }
  function forge(a, b) {
    assert(list[a.id].test)
    return put(
      'Forge',
      [b],
      [to(a.type, b.type)],
      (x) => ['(fun t' + a.id + ' : ' + formula(a.type) + ' => ' + x + ')'],
      { bind: a.id },
    )
  }
  function drive(a, b) {
    let [p, q] = parts(a.type)
    assert(a.type[0] === '>' && p === b.type)
    return put(q === V ? 'Nullifier' : 'Driver', [a, b], [q], (f, x) => [
      q === V ? '(nullify ' + formula(p) + ' ' + f + ' ' + x + ')' : '(' + f + ' ' + x + ')',
    ])
  }
  function braid(a, b) {
    return put('Braider', [a, b], [and(a.type, b.type)], (x, y) => [
      '(conj ' + x + ' ' + y + ')',
    ])
  }
  function split(a) {
    assert(a.type[0] === '&')
    return put('Unbraider', [a], parts(a.type), (x) => [
      '(proj1 ' + x + ')',
      '(proj2 ' + x + ')',
    ])
  }
  function pack(a, b, right = false) {
    let t = right ? flux(b, a.type) : flux(a.type, b)
    return put(right ? 'Flux R' : 'Flux L', [a], [t], (x) => [
      '(' + (right ? 'or_intror' : 'or_introl') + ' ' + formula(b) + ' ' + x + ')',
    ])
  }
  function route(a, b, c) {
    let [p, q] = parts(a.type),
      r = parts(b.type)[1]
    assert(a.type[0] === '|' && b.type === to(p, r) && c.type === to(q, r))
    return put('Switchboard', [a, b, c], [r], (x, y, z) => [
      '(or_ind ' + y + ' ' + z + ' ' + x + ')',
    ])
  }
  function react(a, t) {
    assert(a.type === V)
    return put('Reactor', [a], [t], (x) => ['(False_rect ' + formula(t) + ' ' + x + ')'])
  }
  function couple(a, b) {
    let [p, q] = parts(a.type)
    assert(a.type === to(p, q) && b.type === to(q, p))
    return put('Coupler', [a, b], [iff(p, q)], (x, y) => ['(conj ' + x + ' ' + y + ')'])
  }
  function open(a) {
    let [p, q] = parts(a.type)
    assert(a.type[0] === '=')
    return put('Release', [a], [to(p, q), to(q, p)], (x) => [
      '(proj1 ' + x + ')',
      '(proj2 ' + x + ')',
    ])
  }
  function special(name, ...args) {
    assert(!law)
    law = name
    let t = laws[name].signature(...args)
    return put(
      name,
      [],
      [t],
      () => ['(' + name.toLowerCase() + ' ' + args.map(formula).join(' ') + ')'],
      { rare: true },
    )
  }
  const violet = Object.fromEntries(
    Object.keys(laws).map((name) => [name.toLowerCase(), (...args) => special(name, ...args)]),
  )
  function nullify(cartridge, signal) {
    assert(cartridge.type === no(signal.type))
    return drive(cartridge, signal)
  }
  const goal = build({
    ...violet,
    nullify,
    src,
    test,
    forge,
    drive,
    braid,
    split,
    pack,
    route,
    react,
    couple,
    open,
  })
  put('Receiver', [goal], [], (x) => [x], { target: true })
  let depth = list.at(-1).l + 1
  // Delay late sources so that a reused wire stays legible.
  for (let m of [...list].reverse()) {
    if (!m.l && !m.target) {
      let uses = links.filter(([a]) => parseInt(a) === m.id).map(([, b]) => list[parseInt(b)].l)
      if (uses.length) m.l = Math.min(...uses) - 1
    }
  }
  for (let m of list) {
    let row = list.filter((a) => a.l === m.l)
    m.j = row.indexOf(m)
    m.total = row.length
    m.depth = depth
    if (m.test)
      m.tag = String.fromCharCode(65 + list.filter((a) => a.test && a.id < m.id).length)
    if (m.bind != null) m.tag = list[m.bind].tag
  }
  catalog.push({ title, tip, list, links, law, goal: goal.type })
}
// Each link transmits its type, expression, and set of free test feeds.
// Only the corresponding binder removes a free feed. Receivers require closure.
function inspect(board, edges) {
  let out = {},
    deps = {},
    terms = {},
    bad = [],
    complete = false,
    proof = '',
    leak = false
  for (let m of [...board.list].sort((a, b) => a.l - b.l)) {
    let keys = m.ins.map((_, j) => m.id + (j ? '.' + j : '')),
      inputs = keys.map((k) => edges[k])
    keys.forEach((k, j) => {
      if (edges[k] != null && out[edges[k]] !== m.ins[j]) bad.push(k)
    })
    if (inputs.some((a, j) => out[a] !== m.ins[j])) continue
    let free = new Set(inputs.flatMap((k) => [...deps[k]]))
    if (m.test) free.add(m.id)
    if (m.bind != null) free.delete(m.bind)
    let ts = m.test
      ? ['t' + m.id]
      : m.source
        ? ['s' + m.id]
        : m.term(...inputs.map((k) => terms[k]))
    if (m.target) {
      if (free.size) {
        bad.push(keys[0])
        leak = true
      } else {
        complete = true
        proof = ts[0]
      }
    }
    m.outputs.forEach((t, j) => {
      let k = m.id + (j ? '.' + j : '')
      out[k] = t
      deps[k] = free
      terms[k] = ts[j]
    })
  }
  return { out, bad, complete, proof, leak, deps }
}
