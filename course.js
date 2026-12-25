// Practice uses the same interactions as the campaign, with independent progress.
const chapters = [
  [1, 'Light your first Receiver', 'Getting started'],
  [3, 'Reuse an output'],
  [4, 'Reverse a braid'],
  [7, 'Read nested cables'],
  [10, 'Run a cartridge', 'Machines and test feeds'],
  [12, 'Seal a Test Feed'],
  [14, 'Nest two Forges'],
  [15, 'Load the left channel', 'Routing a choice'],
  [16, 'Load the right channel'],
  [17, 'Wire both routes'],
  [18, 'Reverse the channels'],
  [19, 'Make and use Void', 'Special signals'],
  [20, 'Make a Nullifier'],
  [22, 'Reverse a Coupler'],
  [24, 'Share a feed across routes'],
  [26, 'Combine two directions'],
  [27, 'Oracle', 'Violet hardware'],
  [28, 'Rebound'],
  [29, 'Thaw'],
  [30, 'Breaker'],
  [31, 'Forklift'],
  [32, 'Encore'],
  [
    4,
    'Place your first parts',
    'Build it yourself',
    'Add an Unbraider and a Braider from the tray. Drag the cases to move them. Tap Tidy to line them up, then follow the rings. You can finish with any working layout.',
  ],
  [
    15,
    'Use the signal editor',
    null,
    'Choose Flux L. You already have coral for the left side. Select blue for the unused right side. Try changing it to gold and using Undo inside the editor before you place it.',
  ],
  [
    12,
    'Build a cartridge',
    null,
    'Place a Forge and choose a coral Test Feed. Add two Drivers. Run the test through the coral-to-blue and blue-to-mint cartridges. Then seal the result.',
  ],
  [
    31,
    'Build with violet hardware',
    null,
    'Add Forklift and set its first signal to coral and second to mint. Place a Forge with coral and three Drivers. Two make the route and the last runs Forklift. Tap an installed case to edit a setting.',
  ],
].map(([board, title, section, intro]) => ({ board, title, section, intro }))
const quizNumber = new URLSearchParams(location.search).get('practice')
const stepIndex = /^(0|[1-9][0-9]?)$/.test(quizNumber) ? Number(quizNumber) : -1
const chapter = chapters[stepIndex]
const training = quizNumber !== null && !!chapter && !!chapter.intro === !!$('.bench')
let courseFrame,
  courseIndex,
  completed = new Set(),
  notified = false
try {
  completed = new Set(
    JSON.parse(saves.getItem('braidboard.tutorial.1') || '[]').filter(
      (i) => Number.isInteger(i) && chapters[i],
    ),
  )
} catch {}
const courseNum = (i) => String(i + 1).padStart(2, '0')
function courseMenu() {
  if (training) return signalCourse('menu')
  const next = chapters.findIndex((_, i) => !completed.has(i))
  show(`<div class="course"><small>BRAIDBOARD / PRACTICE</small><h2>Full tutorial</h2>
 <p>Learn the controls on working circuits, then build four of your own. Practice leaves your Learn and Build boards untouched. Choose any lesson or follow the sequence.</p>
 <div class="meter"><i style="width:${(completed.size / chapters.length) * 100}%"></i></div>
 <p>${completed.size} of ${chapters.length} completed</p>
 <button class="go" onclick="practice(${next < 0 ? 0 : next})">${next < 0 ? 'Replay from the start' : completed.size ? 'Continue · ' + chapters[next].title : 'Start the tutorial'} →</button>
 ${chapters.map((c, i) => (c.section ? '<h3>' + c.section + '</h3>' : '') + `<button class="lessonRow" onclick="practice(${i})"><small>${courseNum(i)}</small>${c.title}<em>${completed.has(i) ? '✓' : '›'}</em></button>`).join('')}</div>`)
}
function practice(i) {
  if (!chapters[i]) return
  $('dialog').close()
  courseIndex = i
  if (!courseFrame) {
    try {
      history.pushState({ practice: true }, '', location.href)
    } catch {}
  } else {
    courseFrame.remove()
    courseFrame = null
  }
  if (!courseFrame) {
    courseFrame = document.createElement('iframe')
    courseFrame.title = 'Braidboard interactive tutorial'
    courseFrame.id = 'practiceFrame'
    document.body.appendChild(courseFrame)
    for (const el of document.querySelectorAll('body>header, body>main, #home')) el.inert = true
  }
  courseFrame.src = (chapters[i].intro ? 'build' : 'index') + '.html?practice=' + i
  courseFrame.focus()
}
function leavePractice(fromBack = false) {
  if (!fromBack && history.state?.practice) history.back()
  courseFrame?.remove()
  courseFrame = null
  for (const el of document.querySelectorAll('body>header, body>main, #home')) el.inert = false
  if (!lobby.hidden) home()
  else $('.courseButton')?.focus()
}
// Hosted lessons talk only to their own origin. Local files have no usable origin.
const lessonOrigin = /^https?:$/.test(location.protocol) ? location.origin : '*'
function signalCourse(action) {
  if (window === parent) {
    location.href = 'index.html'
    return
  }
  parent.postMessage({ braidboard: action, index: stepIndex }, lessonOrigin)
}
window.addEventListener('message', (e) => {
  if (lessonOrigin !== '*' && e.origin !== lessonOrigin) return
  if (!courseFrame || e.source !== courseFrame.contentWindow || e.data?.index !== courseIndex)
    return
  const action = e.data.braidboard
  if (action === 'complete') {
    completed.add(courseIndex)
    try {
      saves.setItem('braidboard.tutorial.1', JSON.stringify([...completed]))
    } catch {}
  } else if (action === 'exit' || action === 'menu') {
    leavePractice()
    if (action === 'menu') courseMenu()
  } else if (action === 'next' && completed.has(courseIndex)) {
    if (courseIndex + 1 < chapters.length) return practice(courseIndex + 1)
    leavePractice()
    if (completed.size < chapters.length) return courseMenu()
    show(
      '<small>ALL LESSONS COMPLETE</small><h2>Workshop ready</h2><p>You’ve wired every practice circuit. Try building a board from scratch or revisit any lesson.</p><button class="go" onclick="closeTutorial()">Return to my game</button><button onclick="courseMenu()">Review lessons</button>',
    )
  }
})
function closeTutorial() {
  $('dialog').close()
}
function buildIntro() {
  show(
    `<small>BUILD · ${courseNum(stepIndex)} / ${chapters.length}</small><h2>${chapter.title}</h2><p>${chapter.intro}</p><p>Swipe the tray sideways for more parts. Tap an output, then the marked input. If you get stuck, use the book or Reset.</p><button class="go" onclick="closeBox()">Try it →</button>`,
  )
}
function trainingUpdate() {
  $('#count').textContent = 'TUTORIAL ' + courseNum(stepIndex) + ' / ' + chapters.length
  if (won) {
    if (!notified) {
      signalCourse('complete')
      notified = true
    }
    msg.innerHTML = `<b>Circuit live!</b><button onclick="signalCourse('next')">${stepIndex === chapters.length - 1 ? 'Finish' : 'Next lesson →'}</button>`
  } else if (chapter.intro) buildCoach()
}
function buildCoach() {
  const choosePart = (name, type) => {
    let item = state.items.find((m) => m.name === name)
    if (!item) {
      let tile = $('[data-tool="' + name + '"]')
      tile.classList.add('recommended')
      if (!gesture) tile.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      msg.textContent = 'Add ' + name + (type ? ' · ' + type : ' from the tray.')
    }
    return item
  }
  for (const t of document.querySelectorAll('.recommended')) t.classList.remove('recommended')
  const find = (name, i = 0) => state.items.filter((m) => m.name === name)[i]
  const inputs = state.items.filter((m) => m.name === 'Source')
  let paths = [],
    goal = find('Receiver').id
  if (chapter.board === 4) {
    let split = choosePart('Unbraider')
    if (!split) return
    let braid = choosePart('Braider')
    if (!braid) return
    paths = [
      [inputs[0].id, split.id],
      [split.id + '.1', braid.id],
      [split.id, braid.id + '.1'],
      [braid.id, goal],
    ]
  } else if (chapter.board === 15) {
    let pack = choosePart('Flux L', 'choose blue for the right option')
    if (!pack) return
    if (pack.type !== B) {
      msg.textContent = 'Tap Flux L, choose Edit signal and set the right option to blue.'
      return
    }
    paths = [
      [inputs[0].id, pack.id],
      [pack.id, goal],
    ]
  } else {
    const violet = chapter.board === 31
    let special
    if (violet) {
      special = choosePart('Forklift', 'choose coral, then mint')
      if (!special) return
      if (special.params.join('') !== 'RG') {
        msg.textContent = 'Edit Forklift. Choose coral for A and mint for B.'
        return
      }
    }
    const forge = choosePart('Forge', 'choose coral for the Test feed')
    if (!forge) return
    if (nodes[forge.bind].type !== R) {
      msg.textContent = 'Tap Forge to edit the Test feed. Choose coral.'
      return
    }
    let count = violet ? 3 : 2
    if (!find('Driver', count - 1)) {
      let tile = $('[data-tool="Driver"]')
      tile.classList.add('recommended')
      if (!gesture) tile.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      msg.textContent =
        'Add Driver ' +
        (state.items.filter((m) => m.name === 'Driver').length + 1) +
        ' of ' +
        count +
        '.'
      return
    }
    const d = find('Driver').id,
      f = find('Driver', 1).id
    const source = (t) => inputs.find((m) => m.type === t).id
    paths = [
      [source(to(R, B)), d],
      [forge.bind, d + '.1'],
      [source(to(B, G)), f],
      [d, f + '.1'],
      [f, forge.id],
    ]
    if (violet) {
      let last = find('Driver', 2).id
      paths.push([special.id, last], [forge.id, last + '.1'], [last, goal])
    } else paths.push([forge.id, goal])
  }
  const pending = paths.find(([o, d]) => state.links[d] !== String(o))
  if (!pending) return
  const [o, d] = pending,
    key = selected === 'o' + o ? 'd' + d : 'o' + o
  const port = panel.querySelector('[data-key="' + key + '"]')
  if (!port) return
  panel.querySelectorAll('.beacon').forEach((p) => p.classList.remove('beacon'))
  port.classList.add('beacon')
  msg.textContent =
    (key[0] === 'd' ? 'Connect to the ringed input on ' : 'Tap the ringed output on ') +
    nodes[parseInt(key.slice(1))].name +
    '.'
  if (!gesture) centerPort(key)
}
if (training) {
  document.body.classList.add('training')
  $('header').innerHTML =
    '<button onclick="signalCourse(\'menu\')">‹ Lessons</button><strong>BRAIDBOARD</strong><button onclick="handbook()">Guide</button><button onclick="signalCourse(\'exit\')">Exit</button>'
  document.querySelectorAll('section>button').forEach((b) => (b.hidden = true))
}

window.addEventListener('popstate', () => {
  if (courseFrame) leavePractice(true)
})
