const defaults = {
  sound: true,
  still: matchMedia('(prefers-reduced-motion: reduce)').matches,
  contrast: false,
}
const options = { ...defaults, ...readSave('braidboard.settings', {}) }
const lobby = $('#home'),
  modeName = inBuild ? 'build' : 'learn'
function applyOptions() {
  for (let k of ['still', 'contrast']) document.body.classList.toggle(k, options[k])
}
applyOptions()
const sounds = {}
function effect(name) {
  if (!options.sound) return
  const a = (sounds[name] ??= new Audio(name + '.wav'))
  a.volume = 0.32
  a.currentTime = 0
  a.play().catch(() => {})
}
function toggleOption(k) {
  options[k] = !options[k]
  applyOptions()
  saves['braidboard.settings'] = JSON.stringify(options)
  if (k === 'sound') effect('click')
}
function settings() {
  show(`<small>BRAIDBOARD / PREFERENCES</small><h2>Settings</h2>
 ${Object.entries({ sound: 'Sound effects', still: 'Reduce motion', contrast: 'High contrast' })
   .map(
     ([k, title]) =>
       `<label class="choice">${title}<input type="checkbox" ${options[k] ? 'checked' : ''} onchange="toggleOption('${k}')"></label>`,
   )
   .join('')}
 <h3>Progress</h3><p>${temporary ? 'Local saving is unavailable. Download a copy before changing pages.' : 'Progress stays in this browser. Download a backup before changing devices or clearing site data.'}</p>
 <button onclick="backup()">Download backup ↓</button><button onclick="$('#restoreFile').click()">Restore from file…</button><input hidden id="restoreFile" type="file" accept=".json" onchange="readBackup(this.files[0])">
 <button class="danger" onclick="confirmData()">Erase progress…</button>`)
}
function resumePoint() {
  const s = readSave('braidboard.resume')
  return s && boardID(s.board) && ['learn', 'build'].includes(s.mode) ? s : null
}
function finished(mode, i) {
  return mode === 'learn'
    ? readSave('braidboard.boards', [])?.includes?.(i)
    : !!saves['braidboard.live.' + i]
}
function totalLive(mode) {
  return levels.filter((_, i) => finished(mode, i)).length
}
function home() {
  if (training) return
  $('dialog').close()
  lobby.hidden = false
  try {
    history.replaceState(null, '', '#home')
  } catch {}
  const last = resumePoint()
  lobby.innerHTML = `<div class="hub">
 <div class="logo"><img src="icon.svg" alt="">BRAIDBOARD</div>
 <p>Route the signal. Light the circuit.</p>
 <button class="power" onclick="${last ? `play('${last.mode}',${last.board})` : 'courseMenu()'}">${last ? `Continue · ${last.mode === 'learn' ? 'Learn' : 'Build'} ${num(last.board)}` : 'Start tutorial'} <span>→</span></button>
 <div class="slots">${['learn', 'build']
   .map((m, i) => {
     const count = totalLive(m)
     return `<button onclick="boards('${m}')"><b>${i ? 'Build' : 'Learn'} <i><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 16 16 4M5 4H16V15"/></svg></i></b><span>${i ? 'Place your own parts.' : 'Wire the given parts.'}</span><div class="meter"><i style="width:${2.5 * count}%"></i></div><small>${count} / 40 LIVE</small></button>`
   })
   .join('')}</div>
 <div class="links"><button onclick="courseMenu()">Tutorial · ${completed.size}/26</button><button onclick="handbook()">Field guide</button><button onclick="settings()">Settings</button></div>
 </div>`
}
function play(mode, i) {
  if (mode === modeName) {
    if (inBuild) loadBoard(i)
    else start(i)
  } else location.href = (mode === 'build' ? 'build' : 'index') + '.html#' + i
}
function boards(mode = modeName) {
  const groups = {
    0: 'Foundations',
    9: 'Workshop',
    14: 'Flux',
    18: 'Void & Couplers',
    23: 'Interlocks',
    26: 'Violet hardware',
    32: 'After hours',
    36: 'Final inspection',
  }
  show(
    `<small>${totalLive(mode)} / 40 LIVE</small><h2>Boards</h2><div class="tabs">${['learn', 'build'].map((m) => `<button aria-pressed="${m === mode}" onclick="boards('${m}')">${m === 'learn' ? 'Learn' : 'Build'}</button>`).join('')}</div><p>● In progress　✓ Live</p>` +
      levels
        .map(([title], i) => {
          const live = finished(mode, i),
            draft = saves['braidboard.' + mode + '.' + i]
          return (
            (groups[i] ? '<h3>' + groups[i] + '</h3>' : '') +
            `<button class="lessonRow ${mode === modeName && i === n ? 'current' : ''}" onclick="play('${mode}',${i})"><small>${num(i)}</small>${title}<em>${live ? '✓' : draft ? '●' : ''}</em></button>`
          )
        })
        .join(''),
  )
  if (lobby.hidden) $('article .current')?.scrollIntoView({ block: 'center' })
}
let previousLive, hintsUsed
function enterBoard() {
  if (training) return
  lobby.hidden = true
  try {
    history.replaceState(null, '', '#' + n)
  } catch {}
  saves['braidboard.resume'] = JSON.stringify({ mode: modeName, board: n })
  previousLive = null
  hintsUsed = 0
  panel.classList.remove('powered')
}
function recordHint() {
  hintsUsed++
}
function counts() {
  return {
    wires: Object.keys(inBuild ? state.links : edges).length,
    parts: inBuild ? state.items.filter((m) => !m.fixed && m.name !== 'Test').length : 0,
  }
}
function readScores() {
  const saved = readSave('braidboard.scores', {})
  if (!plain(saved)) return {}
  return Object.fromEntries(
    Object.entries(saved).filter(([key, val]) =>
      validateData({ 'braidboard.scores': { [key]: val } }),
    ),
  )
}
function boardStatus() {
  if (won) {
    const id = modeName + '.' + n,
      stats = readScores(),
      { wires, parts } = counts(),
      best = stats[id]
    if (!best || parts < best.parts || (parts === best.parts && wires < best.wires)) {
      stats[id] = { parts, wires }
      saves['braidboard.scores'] = JSON.stringify(stats)
    }
    if (previousLive === false) {
      effect('win')
      panel.classList.add('powered')
    }
    msg.innerHTML = `<button onclick="results()">✓ Live · Stats</button><button onclick="${n === 39 ? 'boards()' : 'play(modeName,n+1)'}">${n === 39 ? 'Boards' : 'Next'} →</button>`
  } else panel.classList.remove('powered')
  previousLive = won
}
function results() {
  const best = readScores()[modeName + '.' + n] || counts()
  const summary = (s) => (inBuild ? s.parts + ' parts · ' : '') + s.wires + ' wires'
  show(
    `<small>${modeName.toUpperCase()} / ${num(n)}</small><h2>Circuit live!</h2><h3>${levels[n][0]}</h3><p>${summary(counts())}<br>Best circuit · ${summary(best)}${inBuild ? '' : '<br>Hints and guides this visit · ' + hintsUsed}</p><p>${totalLive(modeName)} of 40 boards live</p><button onclick="boards()">All boards</button><button onclick="$('dialog').close()">Review circuit</button>`,
  )
}
window.addEventListener('pageshow', (e) => {
  if (e.persisted) location.reload()
})
if (!training && /^https?:$/.test(location.protocol) && 'serviceWorker' in navigator)
  navigator.serviceWorker.register('./sw.js').catch(() => {})
// Keep the loose wire under the pointer while the view moves.
let edgeFrame, wirePointer
function edgeScroll() {
  edgeFrame = 0
  const e = wirePointer,
    g = inBuild ? gesture : drag
  if (!g?.moved || !e || !selected || $('dialog').open || !lobby.hidden) return
  if (
    (inBuild && (g.id !== e.pointerId || g.key !== selected)) ||
    (!inBuild && g.pointer !== e.pointerId)
  )
    return
  const r = stage.getBoundingClientRect()
  const speed = (v, min, max) =>
    Math.min(10, Math.max(0, (v - max + 34) / 3)) -
    Math.min(10, Math.max(0, (min + 34 - v) / 3))
  const x = stage.scrollLeft,
    y = stage.scrollTop
  stage.scrollBy(speed(e.clientX, r.left, r.right), speed(e.clientY, r.top, r.bottom))
  if (x === stage.scrollLeft && y === stage.scrollTop) return
  if (inBuild) $('#preview').innerHTML = cable(ports[selected], loc(e), ports[selected].t)
  else panel.onpointermove(e)
  edgeFrame = requestAnimationFrame(edgeScroll)
}
window.addEventListener('pointermove', (e) => {
  wirePointer = e
  if (!edgeFrame && (inBuild ? gesture : drag)) edgeFrame = requestAnimationFrame(edgeScroll)
})
for (const name of ['pointerup', 'pointercancel', 'blur'])
  window.addEventListener(name, () => (wirePointer = null))
