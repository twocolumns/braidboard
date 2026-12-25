// Build receives a sequent and an optional axiom name. No reference edges or hints.
const machines = {
  Braider: [2, 1],
  Unbraider: [1, 2],
  Driver: [2, 1],
  Forge: [1, 1],
  'Flux L': [1, 1],
  'Flux R': [1, 1],
  Switchboard: [3, 1],
  Reactor: [1, 1],
  Coupler: [2, 1],
  Release: [1, 2],
  Source: [0, 1],
  Receiver: [1, 0],
  Test: [0, 1],
}
function challenge(i) {
  const b = catalog[i - 9]
  if (b)
    return {
      title: b.title,
      law: b.law,
      supply: b.list.filter((m) => m.source).map((m) => m.outputs[0]),
      goals: [b.goal],
    }
  const rows = levels[i][2].split(' / ').map((r) => r.split(' '))
  const conv = (t) => (typeof t === 'string' ? t : and(...t.map(conv)))
  const read = (c) => conv(parse(c.length === 1 ? c : '(' + c + ')'))
  return {
    title: levels[i][0],
    supply: [
      ...rows[0].map(read),
      ...rows
        .slice(1, -1)
        .flat()
        .filter((s) => s.length === 2)
        .map((s) => to(...s)),
    ],
    goals: rows.at(-1).map(read),
  }
}
const pin = (m, k) => String(m.id) + (k ? '.' + k : '')
function derive(spec, state) {
  const out = {},
    values = {},
    visited = new Set(),
    busy = new Set(),
    errors = {},
    targets = [],
    list = []
  const byId = new Map(state.items.map((m) => [m.id, m]))
  function visit(m) {
    if (visited.has(m)) return
    if (busy.has(m)) throw Error('A wire cannot loop back into its own supply.')
    busy.add(m)
    const args = Array.from({ length: machines[m.name]?.[0] || 0 }, (_, k) => {
      const id = state.links[pin(m, k)]
      if (id == null) return
      const parent = byId.get(parseInt(id))
      if (parent) visit(parent)
      if (!out[id]) errors[pin(m, k)] = 'That wire has lost power.'
      return out[id]
    })
    busy.delete(m)
    visited.add(m)
    const [a, b, c] = args,
      A = a?.t,
      B = b?.t,
      C = c?.t
    const free = new Set(args.flatMap((x) => (x ? [...x.free] : [])))
    function give(t, term, k = 0) {
      if (t.length > 4096 || term.length > 150000)
        throw Error('This cable is too large to display. Try a smaller circuit.')
      out[pin(m, k)] = { t, term, free }
    }
    function wrong(k, msg) {
      errors[pin(m, k)] = msg
    }
    const apply = (fn, x) => '(' + fn + ' ' + x + ')'
    const projections = () => ['proj1', 'proj2'].map((fn) => apply(fn, a.term))
    switch (m.name) {
      case 'Source':
        list.push({ id: m.id, source: true, outputs: [m.type] })
        give(m.type, 's' + m.id)
        break
      case 'Receiver':
        if (a && A !== m.type) wrong(0, 'The Receiver needs ' + words(m.type) + '.')
        else if (free.size)
          wrong(0, 'Seal Test ' + byId.get([...free][0]).tag + ' in its Forge first.')
        targets.push(a)
        break
      case 'Test':
        free.add(m.id)
        give(m.type, 't' + m.id)
        break
      case 'Forge': {
        let test = byId.get(m.bind)
        if (!test || test.name !== 'Test') throw Error('Missing Test Feed.')
        free.delete(test.id)
        if (a)
          give(
            to(test.type, A),
            '(fun t' + test.id + ' : ' + formula(test.type) + ' => ' + a.term + ')',
          )
        break
      }
      case 'Braider':
        if (a && b) give(and(A, B), '(conj ' + a.term + ' ' + b.term + ')')
        break
      case 'Unbraider':
      case 'Release': {
        let braid = m.name === 'Unbraider'
        if (!a) break
        if (A[0] !== (braid ? '&' : '=')) {
          wrong(0, braid ? 'Only a braid can be split.' : 'Release needs a two-way Coupler.')
          break
        }
        let [p, q] = parts(A),
          [x, y] = projections()
        give(braid ? p : to(p, q), x)
        give(braid ? q : to(q, p), y, 1)
        break
      }
      case 'Driver':
        if (a && A[0] !== '>') wrong(0, 'The first input takes a Relay cartridge.')
        else if (a && b) {
          const [p, q] = parts(A)
          if (B !== p) wrong(1, 'This Relay needs ' + words(p) + ' as its feed.')
          else give(q, apply(a.term, b.term))
        }
        break
      case 'Flux L':
      case 'Flux R':
        if (a) {
          let left = m.name === 'Flux L'
          give(
            left ? flux(A, m.type) : flux(m.type, A),
            '(' +
              (left ? 'or_introl' : 'or_intror') +
              ' ' +
              formula(m.type) +
              ' ' +
              a.term +
              ')',
          )
        }
        break
      case 'Reactor':
        if (a && A !== V) wrong(0, 'Reactor accepts only Void.')
        else if (a) give(m.type, '(False_rect ' + formula(m.type) + ' ' + a.term + ')')
        break
      case 'Coupler':
        if (a && A[0] !== '>') wrong(0, 'Use the forward Relay first.')
        if (b && B[0] !== '>') wrong(1, 'Use the reverse Relay second.')
        if (a && b && A[0] === '>') {
          let [p, q] = parts(A)
          if (B !== to(q, p)) wrong(1, 'The second Relay must reverse the first.')
          else give(iff(p, q), '(conj ' + a.term + ' ' + b.term + ')')
        }
        break
      case 'Switchboard':
        if (a && A[0] !== '|') wrong(0, 'Connect the Flux cable first.')
        if (b && B[0] !== '>') wrong(1, 'The left route needs a cartridge.')
        if (c && C[0] !== '>') wrong(2, 'The right route needs a cartridge.')
        if (A?.[0] === '|') {
          let [p, q] = parts(A)
          if (B?.[0] === '>' && parts(B)[0] !== p)
            wrong(1, 'The left route must accept ' + words(p) + '.')
          if (C?.[0] === '>' && parts(C)[0] !== q)
            wrong(2, 'The right route must accept ' + words(q) + '.')
        }
        if (B?.[0] === '>' && C?.[0] === '>') {
          let r = parts(B)[1]
          if (parts(C)[1] !== r) wrong(2, 'Both routes must finish with the same signal.')
          else if (a && args.every((_, k) => !errors[pin(m, k)]))
            give(r, '(or_ind ' + b.term + ' ' + c.term + ' ' + a.term + ')')
        }
        break
      default:
        if (m.name !== spec.law || !laws[m.name]) throw Error('Unavailable component.')
        give(
          laws[m.name].signature(...m.params),
          '(' + m.name.toLowerCase() + ' ' + m.params.map(formula).join(' ') + ')',
        )
    }
    values[m.id] = args
  }
  state.items.forEach(visit)
  const complete =
    !Object.keys(errors).length &&
    targets.length === spec.goals.length &&
    targets.every(Boolean)
  let proof = complete
    ? targets.map((a) => a.term).reduce((x, y) => '(conj ' + x + ' ' + y + ')')
    : ''
  let board = { ...spec, list, goal: spec.goals.reduce(and) }
  return { complete, proof, board, out, values, errors }
}
