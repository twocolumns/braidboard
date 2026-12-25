// Independent lesson text. Device illustrations are rendered from the live board.
const lessons = {
  6: [
    [
      'Braider',
      'Repeat a core',
      'Two blue cores can come from a single live port. Connect the blue Relay output twice, once to each Braider input.',
    ],
  ],
  9: [
    [
      'Receiver',
      'Share the mint',
      'One Receiver needs gold beside mint. The other needs two mint cores. Connect the same mint Relay output to three different inputs.',
    ],
  ],
  13: [
    [
      'Test',
      'Borrow a braid',
      'Test A supplies a whole cable. Split it, swap the cores, then seal the result. The resulting cartridge accepts the original cable.',
    ],
  ],
  25: [
    [
      'Switchboard',
      'Make either route end in Void',
      'A Nullifier is a cartridge. Give the Switchboard a Nullifier for each option. Both routes now end in Void, so sealing this test creates a block on the entire Flux.',
    ],
  ],
  34: [
    [
      'Forklift',
      'Make a route that changes nothing',
      'Connect Test A directly to Forge A. That creates a blue-to-blue cartridge. Run Forklift and reverse its two options using separately sealed routes.',
    ],
  ],
  35: [
    [
      'Rebound',
      'Treat a whole case as one signal',
      'The cartridge Rebound needs takes a block on the entire dashed case. Use the inner mint test to build the right option. Then close the outer test.',
    ],
  ],
  36: [
    [
      'Coupler',
      'One direction is ready',
      'Thaw already runs from a double block back to gold. Forge the forward direction using the two tests, then pair the cartridges.',
    ],
  ],
  37: [
    [
      'Breaker',
      'When two blocks collide',
      'The first core blocks gold. The second blocks the first core. Use the second as a cartridge and the first as its feed, then seal the resulting Void.',
    ],
  ],
  38: [
    [
      'Encore',
      'Give Encore a whole choice',
      'Borrow a block on the complete Flux. Use the coral test to manufacture a coral Nullifier, load it on the right and seal the route that Encore requires.',
    ],
  ],
  39: [
    [
      'Oracle',
      'Route both outcomes',
      'The blue channel can pass straight through its own Forge. For the other channel, the borrowed double block accepts the blue Nullifier. A Reactor recovers blue.',
    ],
  ],

  1: [
    [
      'Source',
      'Find a live wire',
      'A Source supplies one signal. Coral has a horizontal mark, blue a vertical one, gold a slash and mint a cross. A filled circle sends power. A hollow socket receives it.',
    ],
    [
      'Relay',
      'Follow the arrow',
      'Two wires are already in place. Follow coral into the first Relay. The arrow shows coral going in and gold coming out. The other Relay turns blue into mint.',
    ],
    [
      'Braider',
      'Keep the order',
      'A Braider holds two signals side by side. LEFT is the first input and RIGHT is the second. On a wide board, the top input becomes the left core. On a tall board the left input stays on the left.',
    ],
    [
      'Receiver',
      'Match the picture',
      'The Receiver shows the finished cable you need. This one wants gold on the left and mint on the right. The colors, order and surrounding case must all match.',
    ],
    [
      'Braider',
      'Make the connection',
      'Tap a filled output, then a marked input, or drag between them. Tap a connected input to unplug it. Undo restores the previous circuit. Tap a device case to magnify its signals.',
    ],
  ],
  2: [
    [
      'Relay',
      'Choose a route',
      'Only one of the two first Relays makes the gold signal the last Relay needs. Unused parts are fine. Work backward from the Receiver.',
    ],
  ],
  3: [
    [
      'Source',
      'One port, many wires',
      'A wire never uses up a signal. Return to the same blue output and draw a second wire from it. Crossings do not join wires.',
    ],
  ],
  4: [
    [
      'Unbraider',
      'Open the outer case',
      'The Unbraider separates the left and right cores. LEFT comes out on top on a wide board. On a tall board it comes out on the left.',
    ],
    [
      'Braider',
      'Swap the cores',
      'The Receiver wants blue before coral. Run the second output to the first input and the first output to the second input.',
    ],
  ],
  5: [
    [
      'Receiver',
      'Light every Receiver',
      'Each Receiver checks its own signal. The board will stay open until all Receivers are live.',
    ],
  ],
  7: [
    [
      'Braider',
      'A cable inside a cable',
      'A small case inside a larger one counts as one core. Build blue and mint together first. Put that entire braid on the right of coral. Tap the Receiver to inspect its layers.',
    ],
  ],
  8: [
    [
      'Unbraider',
      'Open one layer',
      'Each Unbraider opens exactly one outer case. If a core itself contains a braid, it stays together until you split it again.',
    ],
  ],
  10: [
    [
      'Source',
      'Carry the machine',
      'A blue rectangular case with a chevron is a cartridge. Read it from left to right. This one turns coral into blue. A cartridge travels on a wire just like a single color.',
    ],
    [
      'Driver',
      'Install it, then feed it',
      'A Driver has two inputs. Connect the cartridge to the first and its coral feed to the second. Read ports top to bottom on wide boards or left to right on tall ones.',
    ],
    [
      'Receiver',
      'Read the new sockets',
      'The image beside a socket shows what fits. A plus accepts a wire. A filled socket sends one. On long boards, tap the output, scroll, then tap the input. Fit shows the whole board.',
    ],
  ],
  11: [
    [
      'Unbraider',
      'Keep the cartridge intact',
      'One core holds a whole Relay. Split the outer braid, then plug that cartridge into the Driver. Workshop devices show their required signals in advance.',
    ],
  ],
  12: [
    [
      'Test',
      'Borrow a signal',
      'A gold Test gives you a temporary feed. Its letter follows every result made with it. You can use it repeatedly, but no open test letter can reach the Receiver.',
    ],
    [
      'Forge',
      'Seal a working route',
      'Run Test A through the two Drivers. Feed the resulting mint signal to Forge A. It seals the route into a reusable coral-to-mint cartridge and clears A.',
    ],
    [
      'Receiver',
      'Deliver the cartridge',
      'The goal has a blue case. Send the whole cartridge to the Receiver. You do not have to run it.',
    ],
  ],
  14: [
    [
      'Forge',
      'Seal one letter at a time',
      'Two tests can power one result. Forge B closes only B, leaving A open. Feed that cartridge into Forge A to build a machine that makes another machine.',
    ],
  ],
  15: [
    [
      'Flux L',
      'One of two channels',
      'A dashed amber case with a slash is Flux. It carries one of the two pictured signals. Unlike a braid, it cannot be split. Flux L loads the left option. The other option needs no wire.',
    ],
  ],
  16: [
    [
      'Flux R',
      'Load the other side',
      'Flux R takes the right option. Both loaders here use blue. Look at the position of blue inside each dashed case, then braid the two cases in goal order.',
    ],
  ],
  17: [
    [
      'Switchboard',
      'Plan for either channel',
      'First connect the dashed Flux cable. Then supply two cartridges. The second socket handles the left option and the third handles the right. Both must end at the same color.',
    ],
    [
      'Receiver',
      'One reliable output',
      'The Switchboard delivers mint whichever channel arrives. You never have to guess or select the incoming color.',
    ],
  ],
  18: [
    [
      'Forge',
      'Build both routes',
      'Use each temporary feed to load the opposite position inside a new Flux. Seal each route separately. The two cartridges now send different signals to the same kind of case.',
    ],
  ],
  19: [
    [
      'Nullifier',
      'Recognize a dead end',
      'A blue cartridge ending in a pink ring is a Nullifier. Its first socket takes the cartridge. Its second takes the exact signal shown on the left inside it. Together they produce Void.',
    ],
    [
      'Reactor',
      'Power from Void',
      'The pink ring is a signal called Void. A Reactor takes only Void. If you supply it, it produces the entire cable pictured at its output.',
    ],
  ],
  20: [
    [
      'Forge',
      'Make a Nullifier',
      'If a test route ends at the pink ring, sealing it makes a Nullifier for the test signal. This Receiver wants the sealed cartridge, not the ring alone.',
    ],
  ],
  21: [
    [
      'Test',
      'Read from the inside out',
      'This Test lends a Nullifier. Use it on coral and seal the resulting Void. Your new cartridge takes a Nullifier as its input. Tap the Receiver and open the input layer to see the difference.',
    ],
  ],
  22: [
    [
      'Coupler',
      'Join opposite directions',
      'A mint double arrow means a two-way Coupler. Put the forward cartridge first and its reverse second. Both endpoints must match in opposite order.',
    ],
    [
      'Release',
      'Choose a direction',
      'Release separates a Coupler into two cartridges. The first runs forward, the second backward. Reuse the original Coupler as one half of your final braid.',
    ],
  ],
  23: [
    [
      'Release',
      'Reverse a whole route',
      'One end of this Coupler is a braid. Release both cartridges and exchange their positions in the new Coupler. The braid stays sealed.',
    ],
  ],
  24: [
    [
      'Switchboard',
      'Share a permanent feed',
      'Gold is a real Source, so either test can use it. Each branch braids gold with its temporary feed before loading the new Flux.',
    ],
  ],
  26: [
    [
      'Coupler',
      'Build a safety interlock',
      'One direction turns a block on Flux into two separate blocks. The reverse uses two blocks as the Switchboard routes. Seal both directions before coupling them.',
    ],
  ],
  27: [
    [
      'Oracle',
      'Meet violet hardware',
      'Violet cases supply a special signal for this board. The Oracle gives a Flux containing either coral or a coral Nullifier. You cannot choose which.',
    ],
    [
      'Switchboard',
      'Handle the unusual side',
      'Connect the Oracle to the Flux socket. The right route must accept the entire coral Nullifier, not just coral. Both branches must deliver mint.',
    ],
  ],
  28: [
    [
      'Rebound',
      'Read the nested cartridge',
      'Rebound supplies a cartridge. It asks for a machine that accepts a coral-to-blue Relay and returns coral. Give it that machine through a Driver and it returns coral.',
    ],
    [
      'Forge',
      'Work inside out',
      'Use the test Relay with the coral test. Convert blue to mint and seal the inner route. Use the supplied cartridge to recover coral, then seal the outer route.',
    ],
  ],
  29: [
    [
      'Thaw',
      'Remove two blocks',
      'Look for two blue cases ending in pink rings, one around the other. Thaw takes that double block and restores the innermost signal. Load Thaw in a Driver before splitting the recovered braid.',
    ],
  ],
  30: [
    [
      'Breaker',
      'Break a blocked pair',
      'The input is one Nullifier for a braid of two Nullifiers. Breaker converts that block into Flux. Run its cartridge in a Driver, then handle both alternatives.',
    ],
  ],
  31: [
    [
      'Forklift',
      'Turn a route into a choice',
      'First forge a coral-to-mint cartridge. Forklift is another cartridge. It accepts the whole route and returns Flux containing either a coral Nullifier or mint.',
    ],
    [
      'Driver',
      'Use two cartridges',
      'Plug Forklift into the first socket of the final Driver. The newly forged route is its feed, so it belongs in the second socket.',
    ],
  ],
  32: [
    [
      'Encore',
      'Recover the signal',
      'Encore takes a machine that turns a coral Nullifier into coral. Make this machine by borrowing the Nullifier, producing Void and running the Reactor. Seal the route before using Encore.',
    ],
  ],
  33: [
    [
      'Thaw',
      'Recover an entire choice',
      'The innermost signal can itself be Flux. Use Test B to make the right option, then seal the outer block with Forge A. Thaw recovers the full dashed case.',
    ],
  ],
  40: [
    [
      'Coupler',
      'Close the loop',
      'Use Forklift for the forward cartridge. For the reverse, route the Flux with the test feed available to both branches. Check the open letters before joining the two directions.',
    ],
  ],
}
const stage = document.querySelector('#stage')
let coached = false,
  focusKey = '',
  ratio = 1,
  baseScale = 1
function machineName(m) {
  return m.name || label[m.kind]
}
function slides() {
  return lessons[n + 1] || [[machineName(nodes.at(-1)), 'Plan this board', levels[n][1]]]
}
function illustration(i) {
  let g = panel.querySelector('[data-machine="' + i + '"]')
  if (!g) return ''
  let box = g.getBBox()
  let clone = g.cloneNode(true)
  clone.removeAttribute('transform')
  clone.removeAttribute('data-machine')
  let defs = panel.querySelector('defs')?.outerHTML || ''
  let center = g.transform.baseVal[0].matrix
  let sockets = Object.entries(ports)
    .filter(([, q]) => parseInt(q.id) === i)
    .map(([key, q]) => {
      let s = panel.querySelector('[data-key="' + key + '"]').cloneNode(true)
      s.removeAttribute('tabindex')
      s.removeAttribute('data-key')
      s.setAttribute(
        'transform',
        'translate(' + (q.x - center.e) + ' ' + (q.y - center.f) + ')',
      )
      return s.outerHTML
    })
    .join('')
  return (
    '<svg class="demo" aria-hidden="true" viewBox="' +
    [box.x - 21, box.y - 21, box.width + 42, box.height + 42].join(' ') +
    '">' +
    defs +
    clone.outerHTML +
    sockets +
    '</svg>'
  )
}
function lesson(j = 0) {
  let deck = slides(),
    [name, title, text] = deck[j]

  let i = nodes.findIndex((m) => machineName(m) === name)
  let example =
    n === 0 && j === 0
      ? '<div class="key">' +
        [R, B, Y, G]
          .map(
            (t) =>
              '<span><svg viewBox="-15 -15 30 30">' +
              core(t, 0, 0, 13) +
              '</svg>' +
              names[t] +
              '</span>',
          )
          .join('') +
        '</div>'
      : ''

  show(
    `<small>${training ? 'TUTORIAL' : 'BOARD'} ${num(n)} · ${j + 1} / ${deck.length}</small><h2>${title}</h2>${illustration(i)}${example}<p>${text}</p><div class="choices"><button onclick="${j ? 'lesson(' + (j - 1) + ')' : 'freePlay()'}">${j ? 'Back' : 'Skip'}</button><button class="go" onclick="${j + 1 < deck.length ? 'lesson(' + (j + 1) + ')' : 'coach()'}">${j + 1 < deck.length ? 'Next →' : won ? 'Replay wiring' : 'Guide my wires'}</button></div>${!training && j === 0 ? '<button class="courseStart" onclick="courseMenu()">Full tutorial →</button><button class="bookStart" onclick="handbook()">How to play</button>' : ''}${!training && j === 0 ? '<a class="buildlink" href="build.html#' + n + '">Build this circuit without a layout →</a>' : ''}`,
  )
}
function freePlay() {
  coached = false
  $('dialog').close()
  draw()
}
function coach() {
  if (!training) recordHint()
  if (won) reset()
  coached = true
  focusKey = ''
  selected = drag = null
  $('dialog').close()
  draw()
}
function coachStep() {
  $('#teach').textContent = coached && !won ? 'End guide' : 'Guide'
  if (!coached || won) return
  let remaining = solution.filter(([o, d]) => edges[d] !== o)
  if (!remaining.length) return
  let [o, d] = remaining[0],
    key = selected === 'o' + o ? 'd' + d : 'o' + o
  let q = ports[key],
    m = nodes[parseInt(q.id)],
    target = panel.querySelector('[data-key="' + key + '"]')
  if (!target) return
  target.classList.add('beacon')
  let part = Object.values(ports).filter(
    (a) => parseInt(a.id) === parseInt(q.id) && a.side === q.side,
  ).length
  let index = 1 + Number(q.id.split('.')[1] || 0)
  let unit = machineName(m) + (m.tag ? ' ' + m.tag : '')
  let portName = part > 1 ? ' ' + index : ''
  let count = solution.length - Object.keys(seed).filter((d) => edges[d] === seed[d]).length
  let step = Math.max(1, count - remaining.length + 1)
  let prompt =
    selected && selected !== 'o' + o
      ? 'Tap the ringed output to switch wires.'
      : key[0] === 'o'
        ? 'Tap the ringed ' + unit + ' output' + portName + '.'
        : 'Tap ' + unit + ' input' + portName + ' to connect.'
  msg.innerHTML = '<b>' + step + ' / ' + count + '</b> ' + prompt
  if (!drag && focusKey !== key) {
    focusKey = key
    centerPort(key)
  }
}
function centerPort(key) {
  let t = panel.querySelector('[data-key="' + key + '"]')
  if (!t) return
  let r = t.getBoundingClientRect(),
    s = stage.getBoundingClientRect()
  if (
    r.left < s.left + 10 ||
    r.right > s.right - 10 ||
    r.top < s.top + 10 ||
    r.bottom > s.bottom - 10
  )
    stage.scrollBy(
      r.left + r.width / 2 - s.left - s.width / 2,
      r.top + r.height / 2 - s.top - s.height / 2,
    )
}
let autoFit = false
function fitPanel() {
  let box = panel.viewBox.baseVal
  let fit = Math.min(stage.clientWidth / box.width, stage.clientHeight / box.height)
  baseScale = currentLab ? Math.max(fit, portrait ? 0.94 : 0.93) : fit
  if (!ratio) autoFit = true
  if (autoFit) ratio = fit / baseScale
  panel.style.width = box.width * baseScale * ratio + 'px'
  panel.style.height = box.height * baseScale * ratio + 'px'
  $('#scale').textContent = Math.round(ratio * 100) + '%'
}
function zoom(factor, x, y) {
  let box = panel.getBoundingClientRect(),
    s = stage.getBoundingClientRect()
  x = x ?? s.left + s.width / 2
  y = y ?? s.top + s.height / 2
  let u = (x - box.left) / box.width,
    v = (y - box.top) / box.height
  autoFit = !factor
  ratio = factor === 0 ? 0 : Math.min(10, Math.max(0.12, ratio * factor))
  fitPanel()
  box = panel.getBoundingClientRect()
  stage.scrollBy(box.left + u * box.width - x, box.top + v * box.height - y)
  if (coached && focusKey) centerPort(focusKey)
}
stage.addEventListener(
  'wheel',
  (e) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault()
      zoom(Math.exp(-e.deltaY * 0.009), e.clientX, e.clientY)
    }
  },
  { passive: false },
)
let span = 0
stage.addEventListener(
  'touchmove',
  (e) => {
    if (e.touches.length !== 2) return
    if (e.cancelable) e.preventDefault()
    let [a, b] = e.touches,
      d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
    if (span) zoom(d / span, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2)
    span = d
  },
  { passive: false },
)
stage.addEventListener('touchend', () => (span = 0))
let pan = null
stage.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'mouse' || e.target.closest('[data-key]')) return
  pan = { x: e.clientX, y: e.clientY, left: stage.scrollLeft, top: stage.scrollTop }
})
window.addEventListener('pointermove', (e) => {
  if (!pan || !e.buttons) return
  stage.scrollTo(pan.left + pan.x - e.clientX, pan.top + pan.y - e.clientY)
})
window.addEventListener('pointerup', () => (pan = null))
function layerName(t) {
  return (
    names[t] ||
    (t === V ? 'Void' : t[0] === '>' && parts(t)[1] === V ? 'Nullifier' : tech[t[0]])
  )
}
function scopeTypes(i) {
  let m = nodes[i]
  if (currentLab)
    return [
      ...m.ins.map((t, j) => ['Input ' + (j + 1), t]),
      ...m.outputs.map((t, j) => ['Output ' + (j + 1), t]),
    ]
  let { kind: k, code, type } = m,
    out = evaluate(edges).out
  function convert(s) {
    return typeof s === 'string' ? s : and(...s.map(convert))
  }
  let rows =
    k === 't'
      ? [['Requested', type]]
      : k === 's'
        ? [['Supply', type]]
        : k === 'r'
          ? [
              ['Accepts', code[0]],
              ['Produces', code[1]],
            ]
          : k === '+'
            ? [
                ['Left', out[edges[i]]],
                ['Right', out[edges[i + '.1']]],
                ['Result', out[i]],
              ]
            : [
                ['Cable', out[edges[i]]],
                ['Left', out[i]],
                ['Right', out[i + '.1']],
              ]
  return rows.map(([name, t]) => [name, t && convert(parse(t))])
}
function scope(i) {
  let m = nodes[i],
    title = machineName(m),
    rows = scopeTypes(i)
  let desc = currentLab
    ? captions[title]
    : {
        Source: 'A permanent supply. Reuse its output freely.',
        Relay: 'Feed the left color to get the right color.',
        Receiver: 'Match the entire picture in order.',
        Braider: 'First input becomes the left core. Second becomes the right.',
        Unbraider: 'First output carries the left core. Second carries the right.',
      }[title]
  show(
    '<small>SCOPE · TAP TO ENLARGE</small><h2>' +
      title +
      ' ' +
      (m.tag || '') +
      '</h2><p>' +
      desc +
      '</p>' +
      rows
        .map(([name, t], j) =>
          t
            ? `<button class="row" onclick="lens(${i},${j},'')"><svg viewBox="-68 -40 136 80">${sig(t, 0, 0, 43)}</svg><span>${name}<br><b>${layerName(t)}</b></span><em>＋</em></button>`
            : '<p>' + name + ' · waiting for power</p>',
        )
        .join('') +
      (currentLab && labState.deps[i]?.size
        ? '<p>Open tests · ' +
          [...labState.deps[i]].map((k) => nodes[k].tag).join(', ') +
          '</p>'
        : ''),
  )
}
function lens(i, j, path) {
  let [name, t] = scopeTypes(i)[j]
  for (let k of path) t = parts(t)[+k]
  let meanings = {
    '&': ['Left core', 'Right core', 'Both cores travel together.'],
    '|': ['Left option', 'Right option', 'One channel is live. Provide a route for each.'],
    '>': ['Accepts', 'Produces', 'Use a Driver to run this cartridge.'],
    '=': ['First end', 'Second end', 'Release gives you both directions.'],
  }
  let roles = meanings[t[0]],
    back = path ? `lens(${i},${j},'${path.slice(0, -1)}')` : 'scope(' + i + ')'
  show(
    `<small>${name.toUpperCase()} · LAYER ${path.length + 1}</small><h2>${layerName(t)}</h2><svg class="big" viewBox="-70 -40 140 80">${sig(t, 0, 0, 45)}</svg><p>${roles ? roles[2] + ' Open either part below.' : t === V ? 'A Nullifier produces Void. A Reactor accepts it.' : 'A single signal. Match the color or its mark.'}</p>` +
      (roles
        ? parts(t)
            .map(
              (s, k) =>
                `<button onclick="lens(${i},${j},'${path + k}')">${roles[k]} · ${layerName(s)} <em>＋</em></button>`,
            )
            .join('')
        : '') +
      `<button class="go" onclick="${back}">← Back</button>`,
  )
}
function manual() {
  show(`<small>FIELD GUIDE · ${num(n)}</small><h2>${levels[n][0]}</h2><button class="go" onclick="lesson()">Replay walkthrough →</button><button onclick="coach()">Guide the wiring</button><p>${levels[n][1]}</p>
 <h3>READ THE BOARD</h3><p>Every Receiver must light up. Start at a filled output and tap a matching input. Read sockets top to bottom on wide boards or left to right on tall ones. A glowing ring marks a possible connection. Only the thick mint ring marks a guided step.</p>
 <p>Tap an attached input to unplug. Undo repairs lost wires. Reset clears this attempt. Reuse outputs freely. A crossing does not join wires.</p>
 <p>Use + and − to zoom. Drag the grid to pan. Fit shows the entire board. Tap a device, then a signal to open its layers. Guide can be ended at any time.</p>
 <h3>INSPECT A DEVICE</h3>${nodes.map((m, i) => `<button onclick="scope(${i})">${machineName(m)} ${m.tag || ''}<em>＋</em></button>`).join('')}
 <h3>SYMBOL KEY</h3>${[R, B, G, Y, and(R, B), to(R, B), flux(R, B), V, no(R), iff(R, B)].map((s, k) => `<div class="signature"><svg viewBox="-68 -40 136 80">${sig(s, 0, 0, 42)}</svg><p>${['Coral · horizontal', 'Blue · vertical', 'Mint · cross', 'Gold · slash', 'Braid · both, in order', 'Relay · coral becomes blue', 'Flux · coral or blue', 'Void · feeds a Reactor', 'Nullifier · coral to Void', 'Coupler · either direction'][k]}</p></div>`).join('')}`)
}
