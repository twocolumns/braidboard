// One illustrated manual, shared by the game and the printable offline edition.
const handbookSections = [
  [
    'First circuit',
    [
      [
        'What counts as a win?',
        'Light every Receiver. Its picture specifies the exact cable it wants, including the order of the cores and the cases around them. A lit Receiver in a multi-goal puzzle is only part of the job. You can leave unused machinery on the board.',
      ],
      [
        'Learn, Build and Tutorial',
        'Learn gives you the machines and lets you practice the wiring. Use Guide for the current walkthrough or Hint for a single connection. Build starts with the supplies and Receivers. You choose every intermediate part. Switching modes opens the same board.',
        'Tutorial runs a separate course. Read the illustrated cards, choose Guide my wires, then follow the thick mint ring. The last four lessons use a real tray. Lessons returns to the course list. Exit restores your game. You can replay any lesson.',
      ],
      [
        'Continue, records and backups',
        'Open the main menu with the three lines in the header. Continue returns to your last board. Learn and Build each have their own drafts and completion marks. The tutorial saves finished lessons separately.',
        'Tap Live · Stats after a win. In Build, your best circuit uses the fewest placed parts, then the fewest wires. A Forge and its Test count as one part. Learn tracks the fewest wires, including starter wires. Remove spare parts to improve a record.',
        'Settings lets you change sound, motion and contrast. Download a backup there before changing browsers or devices. Restore replaces the current saves after you confirm. If your browser blocks storage, changing pages can clear progress.',
      ],
      [
        'Walk through Board 1 · First contact',
        'In Learn, the coral and blue Sources are already wired to Relays. Follow the coral wire. Its Relay sends out gold. The other Relay sends out mint. The goal shows gold first, mint second.',
        '1. Tap the filled gold output, then the Braider socket marked LEFT or L. 2. Send mint to RIGHT or R. 3. Tap the new two-core output and connect it to the Receiver. If the colors are reversed, unplug both Braider inputs and swap them.',
        [and(Y, G)],
      ],
      [
        'Try Board 4 in Build',
        'The Source carries coral followed by blue. The Receiver wants the reverse. Add an Unbraider and a Braider. Connect the Source to the Unbraider. Connect the second output to the first input of the Braider and the first output to its second input. Send the finished braid to the Receiver.',
        'The wires can cross. A crossing never joins them. Try Tidy and then Undo to see how the same connections look in different layouts.',
        [and(R, B), and(B, R)],
      ],
    ],
  ],
  [
    'Controls and repairs',
    [
      [
        'Connect, reuse and disconnect',
        'A filled output sends a signal. An input with a plus sign or a small target picture accepts a wire. Tap the output and then the input, or drag between them. Tap the selected output again to cancel. A ring indicates a compatible socket. The thick mint ring in a tutorial points to the next step.',
        'Each input accepts one wire. Draw more wires from the same output whenever you need copies. Tap a wired input to unplug it. Anything downstream that loses power may disconnect. Use Undo to restore the chain.',
      ],
      [
        'Read the ports in order',
        'On a board that flows left to right, read a stack of ports from top to bottom. On a board that flows downward, read a row of ports from left to right. For a Braider, the first input always becomes the left core. The Unbraider sends that core through its first output.',
      ],
      [
        'Zoom, pan and inspect',
        'Use + and −, pinch, or hold Control or Command while scrolling over the board. Fit shows all the parts. Drag empty grid space to pan. For a long route, tap the output, pan to the destination, then tap the input.',
        'Tap a case to open Scope. Tap a signal row to enlarge it. Open either child, then use Back to climb one layer. In Build, Follow a wire back opens the device supplying that input.',
      ],
      [
        'Undo, redo and reset',
        'Undo reverses the last change. Redo reapplies it. Use Command or Control with Z, and add Shift to redo. Reset returns to the starting board. Undo can reverse a reset during the same board visit.',
        'Learn and Build store separate drafts if browser storage is available. A new browser, a moved folder or cleared site data may lose progress. Tutorial remembers finished lessons where supported. Leaving a practice board restarts that lesson.',
      ],
    ],
  ],
  [
    'Reading signals',
    [
      [
        'Four colors, four marks',
        'Coral has a horizontal line. Blue has a vertical line. Mint has a cross. Gold has a diagonal slash. Use the marks even when two colors look alike.',
        [R, B, G, Y],
      ],
      [
        'Braid or Flux?',
        'A solid rounded sheath holds both cores in order. A dashed amber case with a slash holds one of the two possibilities. The two cases below contain the same colors but fit different sockets.',
        [and(R, B), flux(R, B)],
      ],
      [
        'Relay or Coupler?',
        'A blue chevron points from a required input to the resulting output. A mint double arrow holds a route in each direction. A cartridge can itself travel on a wire, just like a colored core.',
        [to(R, B), iff(R, B)],
      ],
      [
        'Void and Nullifier',
        'A pink ring is Void. A blue case ending in that ring is a Nullifier. The third picture shows a block on a block. Read the inner case first. The outside cartridge takes the entire inside cartridge as its feed.',
        [V, no(R), no(no(R))],
      ],
      [
        'Nested cases',
        'Compare the pictures below. On the left, coral sits beside a blue–mint pair. On the right, a coral–blue pair sits beside mint. The same colors are in the same order, but one split gives different results. Always check the outermost case first.',
        [and(R, and(B, G)), and(and(R, B), G)],
      ],
    ],
  ],
  [
    'Device reference',
    [
      [
        'Source and Receiver',
        'A Source is a permanent supply. A Receiver checks a finished signal. Neither can be created from the tray. A board with no permanent Source may need a temporary Test Feed.',
      ],
      [
        'Braider and Unbraider',
        'Braider joins any two signals in Build. A pair can itself become one input. Unbraider opens exactly the outermost solid braid, preserving the two inner cases. It cannot open Flux.',
        'Example: split the cable below. The first output carries coral. The other carries a complete blue-to-mint Relay.',
        [and(R, to(B, G))],
      ],
      [
        'Relay and Driver',
        'Early Learn boards have a Relay already installed. In Build, the same supply appears as a cartridge. Put the cartridge in Driver input 1 and the matching feed in input 2. The output turns on when both fit.',
        'Example: send the coral-to-blue cartridge into input 1 and coral into input 2 to get blue. Two cartridges can be connected this way if the first accepts the other as a feed.',
        [to(R, B), R, B],
      ],
      [
        'Test Feed and Forge',
        'Place a Forge and choose the feed you want to borrow. A matching Test appears with the same letter. Use that Test to build a route. Connect the result to the Forge to seal it as a cartridge. A direct wire from a Test to its Forge makes a pass-through cartridge.',
        'Open letters follow every output that depends on them. A Forge closes only its own letter. Seal inner routes before outer ones. No open letters can reach a Receiver.',
      ],
      [
        'Flux L and Flux R',
        'Use Flux L when you already have the left option. Choose the unused right option in the editor. For Flux R choose the unused left option. Supply the known signal by wire. Both loaders can produce the same case.',
        'Example: Flux L with a coral wire and blue setting produces the case below. Flux R with a blue wire and coral setting produces the same case.',
        [flux(R, B)],
      ],
      [
        'Switchboard',
        'Input 1 takes the Flux cable. Input 2 takes a cartridge for its left option. Input 3 takes one for its right option. Both routes must end with exactly the same signal. The player cannot choose which channel arrives.',
        'These three inputs deliver mint regardless of the active channel.',
        [flux(R, B), to(R, G), to(B, G)],
      ],
      [
        'Nullifier and Reactor',
        'A Nullifier is a cartridge that produces Void. In Build, use a Driver to run it. Supply the Nullifier first and its matching feed second. A Reactor accepts only Void. Choose the output in the editor, then connect the pink ring.',
        [no(B), B, V],
      ],
      [
        'Coupler and Release',
        'Give Coupler the forward Relay first and the reverse Relay second. Release separates the resulting two-way case into the original forward and reverse cartridges. Run either one through a Driver.',
        [to(R, B), to(B, R), iff(R, B)],
      ],
    ],
  ],
  [
    'Building and editing',
    [
      [
        'Place, move and remove',
        'Tap a tray item to place it or drag it onto the workbench. Swipe the tray horizontally for more parts. Drag a case to reposition it. Leave space around other cases. Tap a placed case and choose Remove to take it out. A Test and its Forge move separately but are removed together.',
        'Tidy arranges only the parts you placed. It never supplies missing machinery or wires. Dragging a connected part keeps its wires. A loop that feeds its own supply is rejected.',
      ],
      [
        'Live signal editor',
        'Choose a Forge, Flux loader, Reactor or violet device. The mint outline shows the active part. A question mark is an unfinished choice. IN is a signal supplied later by wire. Select a core or a case. Each new compound case opens two choices. Repeated highlights show where the same setting is reused.',
        'Tap a row or the preview to revisit a choice. Enlarge part isolates it. Show all returns to the whole assembly. Scroll the parts list for deep layers. A faded output is a preview and cannot send power.',
      ],
      [
        'Swap, clear and revise',
        'Swap exchanges the two children of a selected case. Changing a compound case to another compound case keeps both children. Selecting a single core replaces that branch. Clear reopens a choice. Undo and Redo inside the editor affect the draft.',
        'Choose Place to install the part. To change it later, tap its case and select Edit. Check which wires will disconnect before applying changes. Cancel leaves the board alone. Board Undo restores a committed edit.',
      ],
      [
        'Practice editing on Board 31',
        'In Build, choose Forklift. Select Braid, coral, blue and mint. Both copies of Signal A now contain a braid. Tap its Left core row and choose gold. Signal B stays mint. Select Signal A, try Swap, then Undo. Cancel to return without placing anything.',
      ],
    ],
  ],
  [
    'Violet hardware',
    [
      [
        'How violet parts work',
        'Each violet board allows one special kind of device. In Build it appears at the start of the tray. Choose its signal settings. A setting can be a whole case. The Oracle sends Flux directly. The other violet devices supply cartridges that you can run in a Driver.',
        'The pictures in this section use coral and blue as examples. Match the actual board’s colors and inner cases.',
      ],
      [
        'Oracle · Board 27',
        'Supplies a Flux containing a signal or its Nullifier. To use it in a Switchboard, make the right route accept the entire Nullifier.',
        [laws.Oracle.signature(R)],
      ],
      [
        'Rebound · Board 28',
        'Choose A and B. Make a cartridge that accepts an A-to-B Relay and returns A. Run Rebound with that cartridge to recover A.',
        [laws.Rebound.signature(R, B)],
      ],
      [
        'Thaw · Board 29',
        'Choose the signal inside two nested blocks. Thaw takes the double block and returns the original signal. If the original was a braid, it comes back intact.',
        [laws.Thaw.signature(R)],
      ],
      [
        'Breaker · Board 30',
        'Feed Breaker a block on a braid of two Nullifiers. It returns Flux containing the two original options. The two blocked signals must match your settings in order.',
        [laws.Breaker.signature(R, B)],
      ],
      [
        'Forklift · Board 31',
        'Set A to the start of a Relay and B to its end. In a Driver, put Forklift first and the A-to-B Relay second. The resulting Flux contains a Nullifier for A or a supply of B.',
        [laws.Forklift.signature(R, B)],
      ],
      [
        'Encore · Board 32',
        'Choose A. Supply a cartridge that converts an A Nullifier into A. Encore returns A. A Forge with a temporary Nullifier can help you make that cartridge.',
        [laws.Encore.signature(R)],
      ],
    ],
  ],
  [
    'Troubleshooting',
    [
      [
        'My Receiver will not light',
        'Inspect the target and the incoming output. Compare the outer case, then each side. Check for reversed cores and open test letters. In Build, trace an input back to the first unexpected signal. Check other Receivers too.',
      ],
      [
        'No input lights up',
        'Check that you started from a filled output. On a Driver the first port needs a cartridge. On a Switchboard the two routes must produce identical results. Learn routes move forward. In Build, a wire cannot depend on its own result.',
      ],
      [
        'A wire disappeared',
        'Unplugging an input can shut down everything it powers. Use Undo to restore the chain. For an edited case, check the disconnection list before applying the change.',
      ],
      [
        'I cannot see the next part',
        'Use Fit first. Zoom in once you find the area. Swipe the Build tray sideways for more devices. In Learn use Hint or replay Guide. In the tutorial, Lessons lets you choose another practice circuit.',
      ],
    ],
  ],
]
function guideMarkup(standalone = false) {
  const intro = standalone
    ? ''
    : `<div class="guideActions"><button onclick="${training ? "signalCourse('menu')" : 'courseMenu()'}">Full tutorial</button><button onclick="${!lobby.hidden ? 'boards()' : $('.bench') ? 'helpBuild()' : 'manual()'}">${lobby.hidden ? 'This board' : 'Boards'}</button></div>`
  return `<div id="handbook"><small>BRAIDBOARD / FIELD GUIDE</small><h2>How to play</h2>${intro}
 <input type="search" placeholder="Search devices, controls or problems" aria-label="Search the guide" oninput="searchGuide(this.value)">
 <div class="topics">${handbookSections.map(([heading], i) => `<button onclick="guideTopic(${i})">${heading}</button>`).join('')}</div>
 <div class="noResults" hidden>No matches. Try “wire”, “Forge” or “zoom”.</div>
 ${handbookSections.map(([heading, items], i) => `<div class="chapter" id="topic${i}"><h3>${heading}</h3>${items.map(([title, ...body]) => `<details ${standalone || title === 'What counts as a win?' ? 'open' : ''}><summary>${title}</summary>${body.map((p) => (typeof p === 'string' ? '<p>' + p + '</p>' : '<div class="examples">' + p.map((t) => `<svg role="img" aria-label="${words(t)}" viewBox="-68 -41 136 82">${sig(t, 0, 0, 42)}</svg>`).join('') + '</div>')).join('')}</details>`).join('')}<button class="up" onclick="guideTop()">Back to top ↑</button></div>`).join('')}</div>`
}
function handbook() {
  show(guideMarkup())
}
function guideTop() {
  $('#handbook').scrollIntoView({ block: 'start' })
}
function guideTopic(i) {
  $('#handbook input').value = ''
  searchGuide('')
  const target = $('#topic' + i)
  target.querySelector('details').open = true
  target.scrollIntoView({ block: 'start' })
}
function searchGuide(q) {
  const terms = q.toLowerCase().trim().split(/\s+/)
  let total = 0
  document.querySelectorAll('#handbook .chapter').forEach((ch) => {
    let count = 0
    ch.querySelectorAll('details').forEach((d) => {
      const hay = (ch.querySelector('h3').textContent + ' ' + d.textContent).toLowerCase()
      d.hidden = !terms.every((s) => hay.includes(s))
      if (!d.hidden) count++
      d.open = q.trim()
        ? !d.hidden
        : !!$('#printGuide') ||
          d.querySelector('summary').textContent === 'What counts as a win?'
    })
    ch.hidden = !count
    total += count
  })
  $('.noResults').hidden = !!total
  $('.topics').hidden = !!q.trim()
}
