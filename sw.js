const prefix = 'braidboard:' + self.registration.scope + ':'
// Caches from before the game was renamed.
const formerPrefix = 'wired:' + self.registration.scope + ':'
// Files are served cache-first. Change this on EVERY published edit, or returning
// players keep the old files and never receive the fix.
const current = prefix + '1.0-rc2.2'
const files =
  'index.html build.html guide.html style.css release.css lab.js boards.js display.js tutor.js shared.js guide.js engine.js saves.js course.js release.js game.js composer.js build.js click.wav error.wav win.wav manifest.webmanifest icon.svg icon192.png icon512.png loom.svg ends.svg'.split(
    ' ',
  )
self.addEventListener('install', (event) =>
  event.waitUntil(
    caches
      .open(current)
      .then((cache) =>
        cache.addAll(
          files.map(
            (f) => new Request(new URL(f, self.registration.scope), { cache: 'reload' }),
          ),
        ),
      ),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (k) => (k.startsWith(prefix) && k !== current) || k.startsWith(formerPrefix),
            )
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
)
self.addEventListener('fetch', (event) => {
  const u = new URL(event.request.url)
  if (event.request.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return
  u.search = ''
  u.hash = ''
  const file = u.href.slice(self.registration.scope.length) || 'index.html'
  if (files.includes(file))
    event.respondWith(
      caches
        .open(current)
        .then((cache) => cache.match(file))
        .then((hit) => hit || fetch(event.request)),
    )
})
