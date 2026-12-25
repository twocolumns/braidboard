board(
  'Plug and play',
  'Driver takes a cartridge first, then its matching signal.',
  ({ src, drive }) => drive(src(to(R, B)), src(R)),
)
board(
  'Pocket change',
  'Split the supply. Run its cartridge and keep the original coral.',
  ({ src, drive, braid, split }) => {
    let [f, x] = split(src(and(to(R, B), R)))
    return braid(drive(f, x), x)
  },
)
board(
  'Made to order',
  'Test A is temporary. Seal its result in Forge A.',
  ({ test, forge, drive, src }) => {
    let x = test(R)
    return forge(x, drive(src(to(B, G)), drive(src(to(R, B)), x)))
  },
)
board(
  'Twist and seal',
  'Unbraid the test cable. Return the cores in reverse order.',
  ({ test, split, forge, braid }) => {
    let x = test(and(B, Y)),
      [b, y] = split(x)
    return forge(x, braid(y, b))
  },
)
board(
  'Russian dolls',
  'Make a cartridge that builds a second cartridge. Seal B first.',
  ({ test, forge, drive }) => {
    let x = test(R),
      f = test(to(R, G))
    return forge(x, forge(f, drive(f, x)))
  },
)
board(
  'In a flux',
  'Flux L carries the left option. Send its whole casing to the Receiver.',
  ({ src, pack }) => pack(src(R), B),
)
board(
  'Other channel',
  'Flux R loads the right channel. Braid the two casings.',
  ({ src, pack, braid }) => {
    let x = src(B)
    return braid(pack(x, G, true), pack(x, R))
  },
)
board(
  'Either way',
  'Switchboard takes Flux, left cartridge, then right cartridge. Both must land on mint.',
  ({ src, route }) => route(src(flux(R, B)), src(to(R, G)), src(to(B, G))),
)
board(
  'Channel swap',
  'Build both routes. Each must deliver the same reversed Flux.',
  ({ src, test, forge, route, pack }) => {
    let x = test(R),
      y = test(B)
    return route(src(flux(R, B)), forge(x, pack(x, B, true)), forge(y, pack(y, R)))
  },
)
board(
  'Warranty void',
  'Feed a matching signal to the Nullifier. Use the Void to power the Reactor.',
  ({ nullify, src, react }) => react(nullify(src(no(Y)), src(Y)), and(G, B)),
)
board(
  'Back pressure',
  'Use the blue Nullifier to manufacture a coral Nullifier.',
  ({ nullify, test, src, drive, forge }) => {
    let x = test(R)
    return forge(x, nullify(src(no(B)), drive(src(to(R, B)), x)))
  },
)
board(
  'Deep freeze',
  'Test a coral Nullifier against a real coral feed. Seal the Void.',
  ({ nullify, test, src, forge }) => {
    let f = test(no(R))
    return forge(f, nullify(f, src(R)))
  },
)
board(
  'Two-way traffic',
  'Build a Coupler from opposing cartridges. Release both directions and use the reverse.',
  ({ src, couple, open, drive, braid }) => {
    let c = couple(src(to(R, B)), src(to(B, R))),
      [f, g] = open(c)
    return braid(c, drive(g, src(B)))
  },
)
board(
  'Round trip',
  'Release both directions and rebuild the Coupler in reverse.',
  ({ src, couple, open }) => {
    let [a, b] = open(src(iff(and(R, B), Y)))
    return couple(b, a)
  },
)
board(
  'Split decision',
  'Send a shared gold feed down both routes. Preserve the channel order.',
  ({ src, test, braid, pack, route, forge }) => {
    let y = src(Y),
      a = test(R),
      b = test(B)
    return route(
      src(flux(R, B)),
      forge(a, pack(braid(y, a), and(Y, B))),
      forge(b, pack(braid(y, b), and(Y, R), true)),
    )
  },
)
board(
  'No dead ends',
  'Combine two Nullifiers into one that accepts a whole Flux.',
  ({ src, test, forge, route, split }) => {
    let a = test(flux(R, G)),
      [x, y] = split(src(and(no(R), no(G))))
    return forge(a, route(a, x, y))
  },
)
board(
  'Failsafe',
  'Build both halves of the safety interlock. A blocked Flux blocks either channel.',
  ({ nullify, test, forge, pack, braid, route, split, couple }) => {
    let a = test(no(flux(R, B))),
      x = test(R),
      y = test(B)
    let f = forge(
      a,
      braid(forge(x, nullify(a, pack(x, B))), forge(y, nullify(a, pack(y, R, true)))),
    )
    let b = test(and(no(R), no(B))),
      z = test(flux(R, B)),
      [l, r] = split(b)
    return couple(f, forge(b, forge(z, route(z, l, r))))
  },
)
// Violet hardware is supplied only on its designated board.
board(
  'The Oracle',
  'Oracle supplies coral or its Nullifier. Route both possibilities to mint.',
  ({ oracle, route, src }) => route(oracle(R), src(to(R, G)), src(to(no(R), G))),
)
board(
  'Spring loaded',
  'Rebound needs a cartridge that turns a coral-to-blue cartridge into coral. Build it.',
  ({ rebound, src, test, forge, drive }) => {
    let f = test(to(R, B)),
      g = src(to(to(R, G), R)),
      x = test(R)
    return drive(rebound(R, B), forge(f, drive(g, forge(x, drive(src(to(B, G)), drive(f, x))))))
  },
)
board(
  'Cold storage',
  'Thaw the entire frozen braid, then reverse the cores.',
  ({ thaw, src, split, drive, braid }) => {
    let [a, b] = split(drive(thaw(and(Y, G)), src(no(no(and(Y, G))))))
    return braid(b, a)
  },
)
board(
  'Circuit breaker',
  'Breaker delivers Flux from a blocked pair of Nullifiers. Handle both channels.',
  ({ breaker, src, drive, route }) =>
    route(drive(breaker(R, B), src(no(and(no(R), no(B))))), src(to(R, Y)), src(to(B, Y))),
)
board(
  'Forklift',
  'Forge a through-route. Forklift turns it into a choice of two supplies.',
  ({ forklift, src, test, drive, forge }) => {
    let a = test(R)
    return drive(forklift(R, G), forge(a, drive(src(to(B, G)), drive(src(to(R, B)), a))))
  },
)
board(
  'Second wind',
  'Use Encore to recover coral from a double freeze. Forge the missing cartridge.',
  ({ nullify, src, test, forge, drive, react, encore }) => {
    let a = test(no(R))
    return drive(encore(R), forge(a, react(nullify(src(no(no(R))), a), R)))
  },
)
board(
  'Black ice',
  'Build a double freeze for the entire choice, then use Thaw. No permanent Sources.',
  ({ nullify, test, forge, pack, drive, thaw }) => {
    let f = test(no(flux(R, no(R)))),
      x = test(R)
    let neg = forge(x, nullify(f, pack(x, no(R))))
    return drive(thaw(flux(R, no(R))), forge(f, nullify(f, pack(neg, R, true))))
  },
)
board(
  'Zero inventory',
  'Run an identity cartridge through Forklift. Swap its channels without a Source.',
  ({ test, forge, pack, drive, forklift, route }) => {
    let x = test(B),
      a = test(no(B)),
      b = test(B)
    return route(
      drive(forklift(B, B), forge(x, x)),
      forge(a, pack(a, B, true)),
      forge(b, pack(b, no(B))),
    )
  },
)
board(
  'Escape velocity',
  'Make the Oracle’s output using Rebound alone. Test a Nullifier for the entire choice.',
  ({ nullify, test, forge, drive, rebound, pack }) => {
    let t = flux(G, no(G)),
      f = test(no(t)),
      x = test(G)
    return drive(rebound(t, V), forge(f, pack(forge(x, nullify(f, pack(x, no(G)))), G, true)))
  },
)
board(
  'Last light',
  'Build a Coupler between a signal and its double freeze. One direction needs Thaw.',
  ({ test, drive, forge, thaw, couple }) => {
    let x = test(Y),
      f = test(no(Y))
    return couple(forge(x, forge(f, drive(f, x))), thaw(Y))
  },
)
board(
  'Emergency stop',
  'To power Breaker, show that blocking both channels creates a Void. Start with the Test cable.',
  ({ nullify, breaker, test, split, drive, forge }) => {
    let x = test(and(no(Y), no(no(Y)))),
      [a, b] = split(x)
    return drive(breaker(Y, no(Y)), forge(x, nullify(b, a)))
  },
)
board(
  'Standing ovation',
  'Ask Encore for a whole choice. Produce it from a temporary block on both options.',
  ({ nullify, encore, test, drive, forge, pack }) => {
    let q = flux(R, no(R)),
      a = test(no(q)),
      x = test(R)
    return drive(encore(q), forge(a, pack(forge(x, nullify(a, pack(x, no(R)))), R, true)))
  },
)
board(
  'Defrost cycle',
  'Rebuild Thaw with Oracle. One channel passes through. The other needs a Reactor.',
  ({ nullify, oracle, test, react, route, forge }) => {
    let d = test(no(no(B))),
      x = test(B),
      a = test(no(B))
    return forge(d, route(oracle(B), forge(x, x), forge(a, react(nullify(d, a), B))))
  },
)
board(
  'Closed loop',
  'Build a two-way link between a Relay and a Flux cartridge. No permanent feed. Seal every test.',
  ({ nullify, forklift, test, drive, react, route, forge, couple }) => {
    let f = test(to(R, B)),
      c = test(flux(no(R), B)),
      x = test(R),
      a = test(no(R)),
      y = test(B)
    let forward = forge(f, drive(forklift(R, B), f))
    let backward = forge(c, forge(x, route(c, forge(a, react(nullify(a, x), B)), forge(y, y))))
    return couple(forward, backward)
  },
)
