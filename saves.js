// One allowlist covers all local game data. Ignore unrelated apps on the origin.
const inBuild = !!document.querySelector('.bench')
const saveKeys = [
  'braidboard.boards',
  'braidboard.tutorial.1',
  'braidboard.resume',
  'braidboard.settings',
  'braidboard.scores',
  ...Array.from({ length: 40 }, (_, i) =>
    ['learn', 'build', 'live'].map((s) => 'braidboard.' + s + '.' + i),
  ).flat(),
]
// The game was called Wired before its public release. Carry those saves over.
const formerNames = new Map(
  saveKeys.map((k) => [
    k === 'braidboard.boards' ? 'wiredBoards' : k.replace('braidboard.', 'wired.'),
    k,
  ]),
)
try {
  for (const [old, k] of formerNames) {
    const value = localStorage.getItem(old)
    if (value === null) continue
    if (localStorage.getItem(k) === null) localStorage.setItem(k, value)
    localStorage.removeItem(old)
  }
} catch {}
let memory = new Map(),
  temporary = false
function warnSave() {
  temporary = true
  if (document.querySelector('#storageNotice')) return
  let b = document.createElement('button')
  b.id = 'storageNotice'
  b.textContent = 'Saving unavailable · Back up before leaving'
  b.onclick = () => backup()
  document.body.appendChild(b)
}
const vault = {
  getItem(key) {
    if (memory.has(key)) return memory.get(key)
    try {
      return localStorage.getItem(key)
    } catch {
      warnSave()
      return null
    }
  },
  setItem(key, v) {
    try {
      if (v === null) localStorage.removeItem(key)
      else localStorage.setItem(key, v)
      memory.delete(key)
    } catch {
      memory.set(key, v)
      warnSave()
    }
  },
  removeItem(key) {
    this.setItem(key, null)
  },
}
try {
  localStorage.setItem('braidboard.check', '1')
  localStorage.removeItem('braidboard.check')
} catch {
  warnSave()
}
const saves = new Proxy(vault, {
  get: (t, k) => (k in t ? t[k] : t.getItem(k)),
  set: (t, k, v) => {
    t.setItem(k, v)
    return true
  },
})
function readSave(key, fallback = null) {
  try {
    return JSON.parse(vault.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}
function allSaves() {
  let data = {}
  for (let k of saveKeys) {
    const value = readSave(k)
    if (value != null) data[k] = value
  }
  return data
}
function backup() {
  const data = allSaves()
  // A first-run export must be importable even before the first move.
  if (!Object.keys(data).length) data['braidboard.settings'] = { ...options }
  const url = URL.createObjectURL(
    new Blob([JSON.stringify({ format: 'braidboard-1', data }, null, 2)], {
      type: 'application/json',
    }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = 'Braidboard-progress.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}
const boardID = (i) => Number.isInteger(i) && i >= 0 && i < 40
const plain = (x) => x && typeof x === 'object' && !Array.isArray(x)
function checkLearn(i, s) {
  if (!boardID(i) || !plain(s)) return false
  const b = catalog[i - 9]
  if (b) {
    for (const [d, o] of Object.entries(s)) {
      if (
        typeof o !== 'string' ||
        !/^(?:0|[1-9]\d*)(\.[12])?$/.test(d) ||
        !/^(?:0|[1-9]\d*)(\.1)?$/.test(o)
      )
        return false
      let a = b.list[parseInt(o)],
        z = b.list[parseInt(d)]
      if (
        !a ||
        !z ||
        a.l >= z.l ||
        !a.outputs[+o.split('.')[1] || 0] ||
        !z.ins[+d.split('.')[1] || 0]
      )
        return false
    }
    return !inspect(b, s).bad.length
  }
  const parts = foundationNodes(levels[i][2])
  for (let [d, o] of Object.entries(s)) {
    if (
      typeof o !== 'string' ||
      !/^(?:0|[1-9]\d*)(\.1)?$/.test(d) ||
      !/^(?:0|[1-9]\d*)(\.1)?$/.test(o)
    )
      return false
    let a = parts[parseInt(o)],
      z = parts[parseInt(d)]
    if (
      !a ||
      !z ||
      a.l >= z.l ||
      (o.includes('.') && a.code !== '-') ||
      (d.includes('.') && z.code !== '+')
    )
      return false
  }
  return !evaluateFoundation(parts, s).bad.length
}
function validateData(data) {
  if (!plain(data)) return false
  for (let [k, v] of Object.entries(data)) {
    if (!saveKeys.includes(k)) return false
    if (k === 'braidboard.boards' || k === 'braidboard.tutorial.1') {
      if (!Array.isArray(v) || !v.every((i) => boardID(i) && (k === 'braidboard.boards' || i < 26)))
        return false
    } else if (k === 'braidboard.resume') {
      if (!plain(v) || !boardID(v.board) || !['learn', 'build'].includes(v.mode)) return false
    } else if (k === 'braidboard.settings') {
      if (
        !plain(v) ||
        Object.entries(v).some(
          ([key, val]) => !Object.hasOwn(defaults, key) || typeof val !== 'boolean',
        )
      )
        return false
    } else if (k === 'braidboard.scores') {
      if (
        !plain(v) ||
        Object.entries(v).some(
          ([id, item]) =>
            !/^(learn|build)\.(\d|[1-3]\d)$/.test(id) ||
            !plain(item) ||
            Object.keys(item).length !== 2 ||
            !Object.hasOwn(item, 'wires') ||
            !Object.hasOwn(item, 'parts') ||
            Object.values(item).some((a) => !Number.isSafeInteger(a) || a < 0),
        )
      )
        return false
    } else if (k.includes('.live.')) {
      if (v !== 1) return false
    } else if (k.includes('.learn.')) {
      if (!checkLearn(+k.split('.')[2], v)) return false
    } else if (!checkBuildSave(+k.split('.')[2], v)) return false
  }
  return true
}
let toRestore
async function readBackup(file) {
  if (!file) return
  try {
    if (file.size > 8000000) throw Error()
    let { format, data } = JSON.parse(await file.text())
    if (format === 'wired-1' && plain(data)) {
      format = 'braidboard-1'
      data = Object.fromEntries(
        Object.entries(data).map(([k, v]) => [formerNames.get(k) ?? k, v]),
      )
    }
    if (format !== 'braidboard-1' || !Object.keys(data).length || !validateData(data)) throw Error()
    toRestore = data
    confirmData(true)
  } catch {
    show(
      '<h2>Cannot restore this file</h2><p>Choose a valid Braidboard progress JSON file. Your current data is unchanged.</p><button onclick="settings()">Return to settings</button>',
    )
  }
}
function confirmData(restore = false) {
  show(
    `<small>LOCAL DATA</small><h2>${restore ? 'Restore this backup?' : 'Erase progress?'}</h2><p>${restore ? 'Restoring replaces your current boards, settings, records and tutorial progress.' : 'This clears your boards, personal records and tutorial progress. Your display and audio settings stay the same.'}</p><button onclick="backup()">Save a copy first ↓</button><button class="danger" onclick="applyData(${restore})">${restore ? 'Replace current saves' : 'Erase progress'}</button><button onclick="settings()">Cancel</button>`,
  )
}
function applyData(restore) {
  const original = {}
  try {
    saveKeys.forEach((k) => (original[k] = localStorage.getItem(k)))
    for (const k of saveKeys) if (restore || k !== 'braidboard.settings') localStorage.removeItem(k)
    if (restore)
      for (const [k, v] of Object.entries(toRestore)) localStorage.setItem(k, JSON.stringify(v))
  } catch {
    try {
      for (let k of Object.keys(original))
        if (original[k] === null) localStorage.removeItem(k)
        else localStorage.setItem(k, original[k])
    } catch {}
    warnSave()
    settings()
    return
  }
  try {
    history.replaceState(null, '', '#home')
  } catch {}
  location.reload()
}
function checkBuildSave(i, s) {
  if (!boardID(i)) return false
  let spec = challenge(i)
  let state = {
    items: [
      ...spec.supply.map((type) => ({ name: 'Source', type })),
      ...spec.goals.map((type) => ({ name: 'Receiver', type })),
    ],
  }
  let toolsList = Object.keys(machines).filter((x) => !['Source', 'Receiver'].includes(x))
  if (
    !plain(s) ||
    !plain(s.links) ||
    ![s.W, s.H].every((v) => Number.isFinite(v) && v > 0 && v < 1e6)
  )
    return false

  // Recheck immutable level inputs, type grammar and all user-created devices.
  const validType = (t) => {
    if (typeof t !== 'string' || t.length > 4096) return false
    let left = 1
    for (let x of t) {
      if (!left) return false
      if ('&|>='.includes(x)) left++
      else if ('RBGYV'.includes(x)) left--
      else return false
    }
    return left === 0
  }
  if (
    !Array.isArray(s.items) ||
    s.items.length < state.items.length ||
    // The checks below compare every pair of parts. Bound them for crafted files.
    s.items.length > 1000 ||
    !Number.isSafeInteger(s.next) ||
    s.next > 1000001 ||
    typeof s.vertical !== 'boolean'
  )
    return false
  let ids = new Set()
  for (let [i, m] of s.items.entries()) {
    if (
      !plain(m) ||
      !Number.isSafeInteger(m.id) ||
      m.id > 1000000 ||
      m.x < 0 ||
      m.y < 0 ||
      m.x > 1000000 ||
      m.y > 1000000 ||
      m.id < 0 ||
      m.id >= s.next ||
      ids.has(m.id) ||
      ![m.x, m.y].every(Number.isFinite)
    )
      return false
    ids.add(m.id)
    if (
      typeof m.name !== 'string' ||
      Object.keys(m).some(
        (k) => !['name', 'id', 'x', 'y', 'tag', 'bind', 'params', 'type', 'fixed'].includes(k),
      )
    )
      return false
    if ((m.name === 'Test' || m.name === 'Forge') !== !!m.tag) return false
    if (m.name === 'Forge' ? !Number.isSafeInteger(m.bind) : m.bind != null) return false
    if (m.name !== spec.law && m.params != null) return false
    if (m.tag != null && typeof m.tag !== 'string') return false
    if (m.tag && !/^[A-Z][0-9]*$/.test(m.tag)) return false
    if (m.type != null && !validType(m.type)) return false
    if (i < state.items.length) {
      let a = state.items[i]
      if (m.fixed !== true || m.name !== a.name || m.type !== a.type || m.id !== i) return false
    } else if (m.name === spec.law && spec.law) {
      if (
        !Array.isArray(m.params) ||
        m.params.length !== laws[m.name].signature.length ||
        !m.params.every(validType)
      )
        return false
    } else if (![...toolsList, 'Test'].includes(m.name) || m.fixed) return false
    if (['Test', 'Flux R', 'Flux L', 'Reactor'].includes(m.name) && !m.type) return false
  }
  for (const m of s.items.filter((m) => m.tag)) {
    const pair = s.items.filter((other) => other.tag === m.tag)
    if (
      pair.length !== 2 ||
      pair.find((a) => a.name === 'Forge')?.bind !== pair.find((a) => a.name === 'Test')?.id
    )
      return false
  }
  for (const [d, o] of Object.entries(s.links)) {
    if (
      typeof o !== 'string' ||
      !/^(?:0|[1-9]\d*)(\.[12])?$/.test(d) ||
      !/^(?:0|[1-9]\d*)(\.1)?$/.test(o)
    )
      return false
    const src = s.items.find((m) => m.id === parseInt(o)),
      dst = s.items.find((m) => m.id === parseInt(d))
    if (
      !src ||
      !dst ||
      !(machines[dst.name]?.[0] > (+d.split('.')[1] || 0)) ||
      !((machines[src.name]?.[1] ?? 1) > (+o.split('.')[1] || 0))
    )
      return false
  }
  try {
    return !Object.keys(derive(spec, s).errors).length
  } catch {
    return false
  }
}
