# Braidboard

40 circuit puzzles for the browser. No installation, no accounts, works offline.

## Play

Download the repository and open `index.html` in a modern browser. Keep all the
files together. For reliable saves between pages, serve the folder locally:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Then visit <http://127.0.0.1:8000/>.

The full manual is in [README.txt](README.txt). An illustrated, printable
version is in `guide.html`.

## Privacy

The game makes no requests to other sites and has no analytics or remote save
server. Progress stays in your browser's local storage. Settings has backup,
restore and erase.

## Development

Plain HTML, CSS and JavaScript. There is no build step and there are no
dependencies. When you publish a change to any file, also change the version in
`sw.js`. Otherwise returning players keep the cached copy.

## Licence

[MIT](LICENSE)
