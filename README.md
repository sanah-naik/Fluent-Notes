# Fluent Notes

<p align="center">
  <img src="sticky_notes_cute.png" alt="Fluent Notes logo" width="110" height="110" />
</p>

<p align="center">
  <strong>Sticky notes that live on the edge of your Windows screen.</strong><br>
  Hover to peek, click to edit, collapse when you need the space.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Platform-Windows%2011%20%7C%2010-0078D4?style=for-the-badge" alt="Platform: Windows 11 and 10" />
  <img src="https://img.shields.io/badge/Runtime-Electron-47848F?style=for-the-badge&logo=electron&logoColor=white" alt="Runtime: Electron" />
  <img src="https://img.shields.io/badge/Notes-Stored%20locally-107C41?style=for-the-badge" alt="Notes are stored locally" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-success?style=for-the-badge" alt="License: MIT" /></a>
</p>

<p align="center">
  <img src="assets/fluent-hero-overview.gif" alt="Peeking at notes, editing one and switching theme" width="100%" />
</p>

> The animations in this README were recorded before reminders, tags, settings and Recently deleted were added, so some buttons look different now.

## Contents

- [What it does](#what-it-does)
- [Install and run](#install-and-run)
- [Using the app](#using-the-app)
  - [Your first five minutes](#your-first-five-minutes)
  - [The dock](#the-dock)
  - [Peek preview](#peek-preview)
  - [Quick capture](#quick-capture)
  - [Creating a note](#creating-a-note)
  - [The note editor](#the-note-editor)
  - [Checklists and formatting](#checklists-and-formatting)
  - [Reminders](#reminders)
  - [Notes that follow your apps](#notes-that-follow-your-apps)
  - [Tags and search](#tags-and-search)
  - [Notes pinned to the desktop](#notes-pinned-to-the-desktop)
  - [Deleting and restoring](#deleting-and-restoring)
  - [Settings](#settings)
  - [Tray menu](#tray-menu)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [Your data and privacy](#your-data-and-privacy)
- [Troubleshooting](#troubleshooting)
- [For developers](#for-developers)
  - [Commands](#commands)
  - [Build the app](#build-the-app)
  - [Browser demo](#browser-demo)
  - [How it fits together](#how-it-fits-together)
  - [What happens when…](#what-happens-when)
  - [Function reference](#function-reference)
  - [Messages between the page and the app](#messages-between-the-page-and-the-app)
  - [Note format](#note-format)
  - [Saved state](#saved-state)
  - [Safety measures](#safety-measures)
  - [Tests](#tests)
  - [Known limits](#known-limits)
  - [Contributing](#contributing)
- [License](#license)

## What it does

| Feature | What you get |
| :--- | :--- |
| **Quick capture** | One hotkey, type, Enter. "Call the bank tomorrow 3pm" sets the reminder too |
| **Notes that follow your apps** | Attach a note to Excel, Teams or any app, and it shows only while you use that app |
| **Save copied text** | Turn text copied in any app into a note with one hotkey |
| **Edge dock** | Notes appear as colored tabs on the left or right edge of the screen |
| **Peek** | Hover over a tab to read the note without opening it |
| **Click-through** | Empty areas around the dock don't block the apps behind it |
| **Editor** | Movable, resizable window that saves as you type |
| **Formatting** | Bold, italic, underline, strikethrough, nested bullets and checklists |
| **Reminders** | Once or repeating, on any note. Open, snooze or dismiss them when due |
| **Tags and search** | Filter by tag, or search from any app with a hotkey |
| **Pin to desktop** | Keep a note floating anywhere on the screen |
| **Recently deleted** | Restore deleted notes for 30 days |
| **Backups** | Automatic backup and recovery, plus daily copies |
| **Appearance** | 12 note colors, two fonts, and dark, light or Windows-matched theme |
| **Multiple screens** | Choose which screen the dock uses |
| **Private** | No account, no cloud and no tracking |

## Install and run

### Option 1: Ready-made app

1. Download the `StickyNotes-v…-win64.zip` file from the [Releases](../../releases) page. If there isn't one yet, [build it yourself](#build-the-app).
2. Extract it anywhere.
3. Double-click **`Sticky Notes.exe`**.

### Option 2: Run from source

You need Windows 10 or 11 and [Node.js](https://nodejs.org/) 22.12 or newer.

```bash
git clone https://github.com/sanah-naik/Fluent-Notes.git
cd Fluent-Notes
npm install
npm start
```

After the first install you can also double-click `Launch-Sticky-Notes-Widget.bat`.

### Start with Windows

Open **Settings** (the sliders button on the dock) and turn on **Start with Windows**. When running from source, `Enable-Auto-Start-On-Boot.bat` and `Disable-Auto-Start-On-Boot.bat` do the same job.

## Using the app

### Your first five minutes

1. Start the app. Sample notes appear as colored tabs on the right edge of your screen.
2. Hover over a tab to peek at the note, then click the tab to open it.
3. Press `Ctrl+Alt+J` in any app, type a thought and press `Enter`. It is saved as a new note.
4. Click **+** on the dock, or press `Ctrl+Alt+N`, to write a longer note.
5. Type a title at the top and your text below. There is no need to save; it happens as you type.
6. Press `Esc` to close the note. It goes back to being a tab.
7. Press `Ctrl+Alt+H` to tuck the dock away, and again to bring it back.

### The dock

<p align="center">
  <img src="assets/fluent-dock-ergonomics.gif" alt="Collapsing the dock and switching screen edge" width="100%" />
</p>

Each note is a tab showing the first few letters of its title in the note's color. Small marks show more:

| Mark | Meaning |
| :--- | :--- |
| Dot at the top center | Favorite |
| Colored dot in the corner | Tag: blue for Work, green for Personal, red for Urgent, amber for Ideas |
| ⏰ | A reminder is set |

| To do this | Do this |
| :--- | :--- |
| Move the dock up or down | Drag the grip at the top |
| Center it again | Double-click the grip |
| Hide the dock | Click the arrow next to the grip, or press `Ctrl+Alt+H` |
| Bring it back | Click the **NOTES** pill, or press `Ctrl+Alt+H` |
| Reorder notes | Drag one tab onto another |
| See more notes | Scroll over the tabs when there are too many to fit |

The buttons under the tabs, from top to bottom:

| Button | What it does |
| :--- | :--- |
| Magnifier | Opens search and tag filters |
| **+** | Creates a note |
| Double arrow | Moves the dock to the other edge |
| Pin | Turns always on top on or off |
| Speaker | Turns sounds on or off |
| Sliders | Opens settings |
| **✕** | Exits the app |

**Click-through.** The app's window covers the screen but is see-through. It only takes the mouse while the pointer is over the dock, an open note, a preview, a pinned note, a panel or a message. Everywhere else, clicks and scrolling go to the app behind it.

**It remembers where you were.** Dock side, height, hidden state, tag filter, theme and screen are restored at the next start. If a note was open when you exited, it opens again.

### Peek preview

Hover over a tab to see the whole note, its tag, and when it was last changed or when its reminder is due. Move the pointer onto the preview to use it; it closes shortly after you move away.

- Click a checklist item to tick or untick it.
- Click a web link to open it in your browser.
- Use the buttons to pin, edit or delete the note.
- Click anywhere else on the preview to open the editor.

### Quick capture

For catching a thought without leaving what you're doing.

**Type it.** Press `Ctrl+Alt+J` in any app. Type, then press `Enter` to save or `Shift+Enter` for a new line. The box closes and you carry on in the app you were using. `Esc` closes the box without saving; the text is still there next time you open it, until you exit the app.

**Copy it.** Select text anywhere, press `Ctrl+C`, then `Ctrl+Alt+K`. The copied text becomes a note. Pressing it twice doesn't save it twice.

After saving, a message offers **Undo** for 6 seconds.

**Reminders from your words.** The box looks for a time as you type and shows the reminder it found. Click **✕** next to it if you don't want one.

| You type | Reminder |
| :--- | :--- |
| `call the bank tomorrow 3pm` | Tomorrow at 3 PM |
| `tea in 5 minutes` | Five minutes from now |
| `report friday` | The coming Friday at 9 AM |
| `dentist 5 jan 10am` | 5 January at 10 AM |
| `movie tonight at 9` | Today at 9 PM |
| `gym at 6` | The next 6 PM |
| `vitamins every day 9pm` | Every day at 9 PM |
| `timesheet every friday 4pm` | Every Friday at 4 PM |
| `rent every month on the 1st` | The 1st of every month at 9 AM |

- The time is left out of the title, but the note always keeps everything you typed.
- A day without a time means 9 AM; "today" means 6 PM and "tonight" 8 PM.
- "Next Friday" means the Friday of next week, starting on Monday.
- It understands English only, and it works offline. Copied text is never checked for times.

### Creating a note

Click **+**, left-click the tray icon, or press `Ctrl+Alt+N`. The new note goes to the top of the dock with a random color. If you are filtering by a tag, the new note gets that tag.

### The note editor

Click a tab to open its note.

**Title bar**

| Control | What it does |
| :--- | :--- |
| Red or yellow dot | Closes the note back to the dock |
| Green dot | Makes the window larger, up to 920 × 720, or restores it |
| Title | Click to rename, up to 80 characters |
| Save status | Shows *Saving…*, the time of the last save, or *Not saved!* |
| Diagonal arrows | Opens the window sizes |
| Bell | Sets a reminder |
| Star | Marks the note as a favorite |
| Speaker | Turns sounds on or off |

**Window size and position**

- Drag the title bar to move the window. Double-click it to enlarge or restore.
- Drag any edge or corner to resize, down to 320 × 260. Each note remembers its own size.
- Double-click an empty part of the toolbar to center the window.

| Preset | Size |
| :--- | :--- |
| Compact | 380 × 340 |
| Standard | 460 × 420 |
| Large | 640 × 520 |
| Wide | 760 × 440 |
| Spacious | 840 × 640 |

**Toolbar and footer**

- **B**, *I*, <u>U</u> and ~~ab~~ style the selected text. With nothing selected, they apply to what you type next.
- The list buttons turn the selected lines into bullets or a checklist. Click again to turn them back into plain text.
- **Aa** switches between Segoe UI and a casual handwriting font.
- **Copy** puts the note's plain text on the clipboard.
- **Export** saves the note as a Markdown (`.md`) file with its title and formatting.
- The window button attaches the note to an app.
- The **tag** list sets the note's tag.
- The footer has 12 colors: Yellow, Peach, Coral, Rose, Lilac, Lavender, Blue, Seafoam, Mint, Pistachio, Vanilla and Slate.
- **Delete**, **Save Note** and **Close & Dock** are at the bottom.

**Saving.** Changes are saved about a quarter of a second after you stop typing, and again when you close the note or exit. If the disk can't be written, the editor says so, so you can copy your text first.

**While a note is open**, you can keep using everything else on the screen, so you can read a web page and write at the same time. The note stays on top until you close it with `Esc` or **Close & Dock**. `Esc` works when the note has the keyboard, so click it first if you were in another app.

### Checklists and formatting

<p align="center">
  <img src="assets/fluent-interactive-checklists.gif" alt="Ticking checklist items in a note" width="100%" />
</p>

| Type or press | Result |
| :--- | :--- |
| `[]` or `[ ]` at the start of a line | Unticked checkbox |
| `[x]` at the start of a line | Ticked checkbox |
| `-` and a space at the start of a line | Bullet |
| `Enter` | Next item of the same kind |
| `Enter` on an empty item | Moves it out one level, then ends the list |
| `Tab` / `Shift+Tab` | Indent or outdent, up to six levels |
| `Backspace` at the start of an item | Moves it out one level, then makes it plain text |
| `Ctrl+Z` / `Ctrl+Y` | Undo or redo, up to 200 steps while the note is open |

- Click a checkbox to tick it. Ticked items are struck through.
- Nested bullets change shape with each level: • ◦ ▪ –
- Pasting several lines into a list turns each one into an item.
- Pasted text arrives as plain text, without fonts or colors from the other app.
- Web addresses become clickable in previews and pinned notes.

### Reminders

1. Open a note and click the bell.
2. Choose a time:

| Choice | When |
| :--- | :--- |
| In 1 hour | One hour from now |
| This evening | 6 PM today, or tomorrow if it is already past 6 PM |
| Tomorrow | 9 AM tomorrow |
| In a week | 9 AM, seven days from now |
| Your own | Pick a date and time, then click **Set** |

3. To make it repeat, choose **Every day**, **Weekdays**, **Every week** or **Every month** before picking the time. You can also change this later.
4. ⏰ appears on the tab, and the preview shows the time.

When it is due, a card appears at the top of the screen, even if you hid the widget from the tray:

- **Open** opens the note and clears the reminder.
- **Snooze 10 min** asks again in ten minutes.
- **Dismiss** clears the reminder.

The card stays until you answer it, even after a restart. A repeating reminder moves to its next time when you open or dismiss it. Snoozing once doesn't change its usual time, and missed repeats appear only once. A monthly reminder for the 31st uses the last day of shorter months.

To cancel a reminder early, click the bell and choose **Remove reminder**.

Fluent Notes must be running for reminders to appear. Anything missed is shown at the next start. Reminders appear in the app rather than as Windows notifications.

### Notes that follow your apps

Attach a note to an app and it appears only while you're using that app. Keep invoice steps with Excel, or meeting notes with Teams.

1. Open the app you want, then open the note.
2. Click the window button in the note's toolbar.
3. Choose the app from the list. Choose **Always** to undo it.

What to expect:

- When you switch to the app, its notes move to the top of the dock. When you leave, they step aside.
- If the note is pinned to the desktop, the pinned card comes and goes too.
- **+2** under the tabs means two notes belong to other apps. Click it to show them for now.
- Search and tag filters always look through every note.
- Reminders appear whichever app you're in.
- Clicking the dock or the taskbar doesn't hide the notes for the app you were using.

It matches the whole app, not a single file or website: a note attached to Chrome shows for every page in Chrome.

**Privacy.** Fluent Notes checks only the program's name, such as `excel.exe`, and never looks at window titles or contents. It checks only while at least one note is attached to an app. The app's name is saved in that note and nowhere else.

### Tags and search

Pick **Work**, **Personal**, **Urgent** or **Ideas** in the editor's toolbar. Each note can have one tag.

To find a note:

1. Click the magnifier, or press `Ctrl+Alt+F` in any app. If the dock is hidden, it opens.
2. Type part of the title or text. Capital letters don't matter.
3. Click a tag button to show only that tag. You can combine it with a search.
4. Press `Enter` to open the first match, or `↑` and `↓` to choose another.
5. Click **✕** in the search box to clear the search and show every note.

### Notes pinned to the desktop

Click the pin in a note's preview to keep the note on screen as a card.

- Drag the card to move it, or its bottom-right corner to resize it.
- Tick checklist items and open links directly on the card.
- **✎** opens the editor and **📌** unpins the note. Unpinning doesn't delete it.
- Pinned notes stay in place when the dock is hidden.
- They follow the same always on top setting as the dock.

### Deleting and restoring

Delete a note from its preview or the editor.

- **Right away:** click **Undo** in the message, which stays for 6 seconds.
- **Within 30 days:** open **Settings → Recently deleted** and click **Restore**. The note returns to its old place with its formatting.
- **For good:** click **Empty** in that panel, then click again to confirm. See [Your data and privacy](#your-data-and-privacy) for what stays in backups.

### Settings

<p align="center">
  <img src="assets/fluent-themes-wallpapers.gif" alt="Switching between dark and light themes" width="100%" />
</p>

Open settings with the sliders button or from the tray menu. Changes apply at once.

| Setting | Choices | Notes |
| :--- | :--- | :--- |
| Theme | Dark, Light, Same as Windows | Changes the dock, panels and messages; notes keep their own color |
| Dock side | Right or left edge | |
| Screen | Any connected screen | Shown only with more than one screen. If that screen is unplugged, the main one is used |
| Sounds | On or off | Off by default. Sounds are generated by the app, so there are no audio files |
| Always on top | On or off | When off, other windows can cover the dock and pinned notes |
| Start with Windows | On or off | |
| Recently deleted | Opens the list | |
| Notes folder | Opens the folder with your files | |

Settings also lists the global hotkeys and warns you if another app has already taken one.

The wallpapers in the animation belong to the [browser demo](#browser-demo) only.

### Tray menu

Left-click the tray icon to create a note, or to show the widget if it is hidden. Right-click it for:

| Item | What it does |
| :--- | :--- |
| Quick Capture | Opens the quick capture box |
| Save Copied Text | Turns the copied text into a note |
| New Note | Creates a note |
| Search Notes | Opens search |
| Show / Hide Widget | Hides everything, including pinned notes, or shows it again |
| Collapse / Expand Dock | Hides or shows only the dock |
| Switch Edge | Moves the dock to the other side |
| Toggle Mute / Sound | Turns sounds on or off |
| Reload Widget | Restarts the page without closing the app |
| Settings | Opens settings |
| Exit Widget | Closes the app |

## Keyboard shortcuts

**In any app**

| Shortcut | Action |
| :--- | :--- |
| `Ctrl+Alt+J` | Quick capture |
| `Ctrl+Alt+K` | Save copied text as a note |
| `Ctrl+Alt+N` | New note |
| `Ctrl+Alt+F` | Search notes |
| `Ctrl+Alt+H` | Hide or show the dock |

**When Fluent Notes has focus**

| Shortcut | Action |
| :--- | :--- |
| `Ctrl+N` | New note |
| `Ctrl+F` | Search |
| `↑` / `↓`, then `Enter` | Move through notes, then open one |
| `Esc` | Close the note, quick capture, preview, search or settings |
| `Ctrl+Shift+Q` | Exit |

**In the editor**

| Shortcut | Action |
| :--- | :--- |
| `Ctrl+B` / `Ctrl+I` / `Ctrl+U` | Bold / italic / underline |
| `Ctrl+Shift+8` | Bulleted list |
| `Ctrl+Shift+C` | Checklist |
| `Tab` / `Shift+Tab` | Indent / outdent |
| `Ctrl+Z` / `Ctrl+Y` | Undo / redo |
| `Ctrl+S` | Save now |

## Your data and privacy

Notes are stored only on your computer. The app itself makes no network requests; web links open in your browser when you click them.

**Notes are not encrypted.** Anyone who can open your files can read them, so avoid storing passwords.

To find your files, open **Settings → Notes folder**. When running from source, they are in the project folder and excluded from Git.

| File | Contents |
| :--- | :--- |
| `notes.json` | Your notes |
| `notes_backup.json` | Copy of the last saved notes, used if `notes.json` is missing or damaged |
| `backups/` | One copy per day of use, for the last 14 such days |
| `trash.json` | Recently deleted notes |
| `app_state.json` | Settings, dock position and the last open note |
| `notes.corrupt-….json` | Copy of a damaged file, kept so nothing is thrown away |

Emptying **Recently deleted** does not remove older copies of a note from `backups/`. Delete those files too if a note must be gone completely.

## Troubleshooting

| Problem | Try this |
| :--- | :--- |
| The dock is missing | Press `Ctrl+Alt+H`, or choose **Show / Hide Widget** from the tray menu |
| A hotkey does nothing | Another app may be using it. Settings names any hotkey that is taken |
| The app won't open twice | That is intended: two copies could overwrite each other's notes |
| Going back to an older copy | Exit the app, copy a file from `backups/` over `notes.json`, then start it again |
| Something looks stuck | Choose **Reload Widget** from the tray menu |

## For developers

### Commands

| Command | What it does |
| :--- | :--- |
| `npm start` | Runs the app |
| `npm test` | Runs the unit tests |
| `npm run test:app` | Drives the real app in hidden windows, using temporary data |
| `npm run build` | Builds the app folder and zip in `dist/` |
| `npm run package:portable` | Builds a single portable `.exe` with electron-builder |
| `npm run package:installer` | Builds a Windows installer with electron-builder |
| `npm run web` | Serves the browser demo (needs Python) |

### Build the app

`npm run build` creates:

- `dist/StickyNotes-win32-x64/`, a folder that runs without installing
- `dist/StickyNotes-v<version>-win64.zip`, the same app ready to share

### Browser demo

Run `npm run web` and open `http://localhost:8080`. It shows the app on a simulated desktop and keeps notes in the browser's storage. Tray, global hotkeys, click-through and start with Windows need the desktop app.

### How it fits together

```
main.js ──── storage.js        Windows integration and files on disk
   │   └──── active-app.js     Which app is in front
   │
preload.js                     The only bridge between the two sides
   │
app.js ───── note-format.js    Everything you see, and the note text model
       └──── quick-parse.js    Times in quick notes
```

| Path | Purpose |
| :--- | :--- |
| `main.js` | Window, tray, global hotkeys, screens, start with Windows |
| `preload.js` | Exposes a small, fixed set of actions as `window.electronAPI` |
| `storage.js` | Safe saving, backups, recovery and trash |
| `active-app.js` | Sees which app is in front, using the [Koffi](https://koffi.dev/) library to call Windows |
| `note-format.js` | Parses, edits and renders note text; has no page or Electron code |
| `quick-parse.js` | Finds times such as "tomorrow 3pm" in quick notes |
| `app.js` | Dock, preview, editor, pinned notes, reminders and settings |
| `boot.js` | Hides the simulated desktop before the first paint |
| `index.html`, `styles.css` | Page structure and appearance |
| `notes.example.json` | Sample notes shown on first run |
| `scripts/` | Build script and the tools that record the README animations |
| `test/` | Unit tests and app tests |

### What happens when…

**You type in a note**

1. `tidyAfterInput` checks the page still has one clean element per line, and turns `[]` or `- ` into list items.
2. `recordEdit` adds an undo step. Quick typing is grouped into one step.
3. `triggerAutoSave` waits 250 ms after the last key, then calls `flushSave`.
4. `applyEditorToNote` turns the page into plain text plus formatting, and stops if nothing changed.
5. `saveNotes` in `app.js` sends the list to `main.js`, and `saveNotes` in `storage.js` writes the files.

**Notes are written to disk**

1. Before the first change of the day, the current notes are copied to `backups/`.
2. `notes.json` is written to a temporary file, which then replaces the old one.
3. `notes_backup.json` is written the same way, unless the list is empty.

**The app starts**

1. If another copy is already running, the new one closes and the first one is shown.
2. `loadNotes` in `storage.js` reads `notes.json`. An empty list is accepted, because you may have deleted everything.
3. If the file is damaged, a copy is kept as `notes.corrupt-….json`.
4. If it is damaged or missing, the app tries `notes_backup.json`, then the daily backups from newest to oldest.
5. On the very first run, the sample notes are shown.
6. The previous session is restored, and overdue reminders appear.

### Function reference

<details>
<summary><strong><code>app.js</code></strong>: everything you see</summary>

**Click-through**

| Function | Purpose |
| :--- | :--- |
| `refreshClickThrough` | Takes the mouse only when the pointer is over a visible control |
| `refreshClickThroughSoon` | Checks now and again after an animation has finished |
| `renderDockTabsSafely`, `releasePointer` | Wait for the mouse button to be released before redrawing tabs, so clicks are not lost |

**Dock**

| Function | Purpose |
| :--- | :--- |
| `applyDockSide` | Draws the dock on the left or right edge |
| `setDockSide` | Changes the side and remembers it |
| `positionDock` | Sets the height, keeping the dock on screen |
| `collapseDock`, `expandDock`, `toggleDockCollapse` | Hide or show the dock |
| `renderDockTabs` | Draws the tabs, including drag to reorder |
| `renderTagChips` | Draws the tag filters, including any extra tags in use |
| `getVisibleNotes` | Applies the search text and tag filter |
| `activateTabByIndex` | Moves through tabs with the arrow keys |
| `openSearch` | Shows the search box, opening the dock if needed |

**Sound**

| Function | Purpose |
| :--- | :--- |
| `playFluentSound` | Generates the short click, peek, save and delete sounds |
| `toggleSound`, `updateSoundUI` | Switch sounds and update the speaker icons |

**Loading and saving**

| Function | Purpose |
| :--- | :--- |
| `loadNotes` | Loads the browser copy first, then the files on disk |
| `syncWithDisk` | Loads notes, trash and state from disk |
| `saveNotes` | Saves all notes and reports a failure to the user |
| `loadAppState`, `saveAppState` | Load and save settings and position |
| `restorePreviousSession` | Restores the dock, theme, filter and open note |

**Preview and pinned notes**

| Function | Purpose |
| :--- | :--- |
| `handleTabMouseEnter`, `handleTabMouseLeave`, `hidePeekCard` | Show and hide the preview |
| `formatContentToHtml` | Draws a note's text for previews and pinned notes |
| `formatRelativeTime` | Writes times such as "Updated 5m ago" |
| `toggleNoteCheck` | Ticks an item outside the editor |
| `renderPinnedNotes` | Draws the pinned cards |
| `setupNoteDrag`, `setupPinnedNoteResize` | Move and resize pinned cards |

**Notes and the editor window**

| Function | Purpose |
| :--- | :--- |
| `createNewNote` | Adds a note to the top of the dock |
| `openNoteEditor`, `closeNoteEditor` | Open or close a note, saving first |
| `applyEditorColor`, `setEditorFont`, `updateFavoriteUI` | Show the note's color, font and star |
| `toggleMaximizeEditor` | Enlarges or restores the window |
| `applySizePreset`, `updateActiveSizePresetUI` | Apply and highlight a size preset |
| `startEditorDrag`, `startResizeEditor`, `recenterEditor` | Move, resize and center the window |

**Editor text**

| Function | Purpose |
| :--- | :--- |
| `readLines`, `readEditor` | Read the page into a list of lines |
| `renderEditor`, `editorLineHtml` | Draw a list of lines |
| `createCheckboxButtonHtml`, `getBulletSymbol` | Draw checkboxes and bullets |
| `positionOf`, `domPoint` | Convert between page positions and line positions |
| `getEditorSelection`, `setEditorSelection` | Read or set the caret and selection |
| `editSelection` | Runs one edit on the selection, redraws and saves |
| `applyInlineFormat`, `applyLineType` | Bold and other styles; bullets and checklists |
| `tidyAfterInput`, `isEditorTidy` | Clean up after the browser changes the page |
| `updateEditorPlaceholder` | Shows the hint in an empty note |
| `updateCharCount` | Updates a text counter; the page does not currently show one |
| `getEditorContent`, `setEditorContent` | Get the plain text, or load a note |
| `resetEditorHistory`, `recordEdit`, `stepHistory` | Undo and redo |
| `applyEditorToNote`, `flushSave`, `triggerAutoSave`, `manualSaveNote` | Save the open note |
| `updateSaveStatus`, `showEditorSaveToast` | Show the save status and short messages |

**Deleting**

| Function | Purpose |
| :--- | :--- |
| `deleteNoteById`, `deleteCurrentNote` | Move a note to Recently deleted |
| `showUndoToast`, `hideUndoToast`, `runUndo` | The short message with its Undo button |
| `saveTrash`, `restoreFromTrash`, `renderTrash` | Save, restore and list deleted notes |

**Notes that follow apps**

| Function | Purpose |
| :--- | :--- |
| `isInActiveApp` | Decides whether a note belongs on screen now |
| `updateAppWatching`, `onActiveAppChanged` | Start or stop watching, and react to a change |
| `renderOtherAppsPill` | Shows how many notes belong to other apps |
| `updateAppUI`, `renderAppList` | The app button and its list |

**Quick capture**

| Function | Purpose |
| :--- | :--- |
| `openQuickCapture`, `closeQuickCapture`, `updateQuickCapture` | Show, hide and update the box |
| `findQuickReminder` | Finds a time in the text, unless you turned it off |
| `saveQuickCapture` | Saves the box as a note |
| `saveClip` | Saves copied text as a note |
| `titleFrom` | Makes a title from the first line |

**Reminders**

| Function | Purpose |
| :--- | :--- |
| `setReminder`, `reminderFields`, `onReminderChanged` | Set, change or remove a reminder |
| `finishReminder` | Clears a reminder, or moves a repeating one to its next time |
| `snoozeReminder` | Asks again in ten minutes |
| `checkReminders` | Runs every 5 seconds and shows a card for each one due |
| `reminderPreset` | Works out times such as "tomorrow at 9 AM" |
| `closeEditorPopovers` | Closes the menus in the note window |
| `updateReminderUI`, `formatReminder`, `describeReminder`, `toLocalInputValue` | Show the reminder in the editor |

**Settings and startup**

| Function | Purpose |
| :--- | :--- |
| `openSettings`, `closePanels` | Open and close the panels |
| `applyTheme`, `setTheme` | Show and remember the theme |
| `setAlwaysOnTop` | Changes and remembers always on top |
| `setupNativeWidgetMode` | Connects tray, hotkey, search and dock buttons |
| `updateClock`, `createBrowserExitPill`, `removeBrowserExitPill` | Browser demo only |

</details>

<details>
<summary><strong><code>note-format.js</code></strong>: note text</summary>

A note is handled as a list of lines. Each line has a type (`text`, `bullet` or `check`), an indent, a ticked state and pieces of styled text. The functions that edit text return a new list and the new caret position, and leave the original unchanged.

| Function | Purpose |
| :--- | :--- |
| `parseLine`, `parse` | Turn saved text into lines |
| `serialize`, `linePrefix` | Turn lines back into saved text and formatting |
| `makeLine`, `mergeRuns`, `sliceRuns` | Build lines, and join or cut styled text |
| `insertText` | Types or pastes, including several lines at once |
| `deleteRange` | Deletes within a line or across lines |
| `enter` | Splits a line or ends a list |
| `backspaceAtStart`, `outdentOrPlain` | Outdent, leave a list or join two lines |
| `indentLines` | Indents or outdents the selected lines |
| `toggleType` | Switches lines between text, bullets and checklist |
| `toggleFlag` | Switches a text style on or off |
| `toggleCheck` | Ticks one line of a saved note |
| `runsToHtml`, `runsToLinkedHtml` | Create safe HTML, with links where needed |
| `toMarkdown` | Creates the exported Markdown |

</details>

<details>
<summary><strong><code>quick-parse.js</code></strong>: times in quick notes</summary>

| Function | Purpose |
| :--- | :--- |
| `parseReminder` | Returns the time found and the text without it, or nothing |
| `nextRepeat` | Works out the next time for a repeating reminder |
| `findDay` | Finds words such as "tomorrow", "friday" or "5 jan" |
| `findClock` | Finds times such as "3pm", "15:00" or "at 6" |
| `dayAfter` | Works out a date a number of days ahead |

</details>

<details>
<summary><strong><code>storage.js</code></strong>: files on disk</summary>

| Function | Purpose |
| :--- | :--- |
| `writeAtomic` | Writes a temporary file, then swaps it in. Retries if another program briefly locks the file |
| `readArray` | Reads a file and reports whether it is fine, missing or damaged |
| `saveNotes` | Checks the data, then writes the notes and backups |
| `loadNotes` | Loads notes, recovering from backups if needed |
| `keepDailyBackup`, `dailyBackups` | Create daily copies, keep 14, and list them |
| `saveTrash`, `loadTrash` | Store deleted notes and leave out those older than 30 days |

</details>

<details>
<summary><strong><code>active-app.js</code></strong>: which app is in front</summary>

| Function | Purpose |
| :--- | :--- |
| `windows` | Connects to the Windows functions it needs, once |
| `classOf`, `pidOf`, `exeOf` | Find a window's kind, process and program name |
| `getActiveApp` | The program in front, ignoring the taskbar and Fluent Notes itself |
| `listOpenApps` | Programs with an open window, for the list in the editor |
| `watchActiveApp` | Checks every 0.4 seconds and reports changes |
| `friendlyName` | Turns `winword.exe` into "Word" |

</details>

<details>
<summary><strong><code>main.js</code></strong>: Windows integration</summary>

| Function | Purpose |
| :--- | :--- |
| `createWindow` | Creates the see-through window and sends web links to the browser |
| `getTargetDisplay`, `fitWindowToDisplay` | Find the chosen screen and fit the window to it |
| `send` | Passes a tray or hotkey action to the page |
| `startCapture`, `finishCapture` | Open quick capture, then return the keyboard to the app you were in |
| `openInBrowser` | Opens `http` and `https` links only |
| `getDataDir`, `readState` | Find the notes folder and read the saved state |
| `loginItem`, `isAutoStartOn`, `setAutoStart` | Start with Windows |
| `attempt` | Runs an action and reports success or the error |
| `registerIpc` | Handles every request from the page |
| `setupTray` | Creates the tray icon and menu |

</details>

### Messages between the page and the app

The page has no direct access to files or Node.js. It can only call these actions on `window.electronAPI`:

<details>
<summary>All actions and events</summary>

| Action | Message | Purpose |
| :--- | :--- | :--- |
| `getNotesFromDisk` | `get-notes-from-disk` | Load notes |
| `saveNotesToDisk` | `save-notes-to-disk` | Save notes |
| `saveNotesBeforeExit` | `save-notes-before-exit` | Save and wait, just before closing |
| `getTrashFromDisk` | `get-trash-from-disk` | Load deleted notes |
| `saveTrashToDisk` | `save-trash-to-disk` | Save deleted notes |
| `getStateFromDisk` | `get-state-from-disk` | Load settings and position |
| `saveStateToDisk` | `save-state-to-disk` | Save settings and position |
| `getSystemInfo` | `get-system-info` | Screens, start with Windows, unavailable hotkeys |
| `setAutoStart` | `set-auto-start` | Change start with Windows |
| `setDisplay` | `set-display` | Move to another screen |
| `listOpenApps` | `list-open-apps` | Programs that are open now |
| `watchActiveApp` | `watch-active-app` | Start or stop watching the app in front |
| `openDataFolder` | `open-data-folder` | Open the notes folder |
| `setIgnoreMouseEvents` | `set-ignore-mouse-events` | Turn click-through on or off |
| `setAlwaysOnTop` | `set-always-on-top` | Change always on top |
| `showWindow` | `show-window` | Bring the widget forward for a reminder |
| `finishCapture` | `finish-capture` | Return to the app used before quick capture |
| `quitApp` | `app-quit` | Exit |

| Event from the tray or a hotkey | Message |
| :--- | :--- |
| `onNewNoteTrigger` | `trigger-new-note` |
| `onActiveAppChanged` | `active-app-changed` (with the program name) |
| `onQuickCaptureTrigger` | `trigger-quick-capture` |
| `onClipTrigger` | `trigger-clip` (with the copied text) |
| `onSearchTrigger` | `trigger-search` |
| `onSettingsTrigger` | `trigger-settings` |
| `onToggleCollapse` | `trigger-toggle-collapse` |
| `onToggleDockSide` | `trigger-toggle-dock-side` |
| `onToggleSoundTrigger` | `trigger-toggle-sound` |

</details>

### Note format

```json
{
  "id": "note-1789322191000",
  "title": "Groceries",
  "content": "Buy today\n[x] Milk\n  [ ] Oat milk\n• Bread",
  "formats": { "0": [[4, 9, "b"]] },
  "color": "mint",
  "tag": "personal",
  "isFavorite": false,
  "isPinned": false,
  "pinnedPos": { "x": 200, "y": 150 },
  "fontStyle": "clean",
  "reminderAt": 1789408591000,
  "updatedAt": 1789322191000
}
```

| Field | Meaning |
| :--- | :--- |
| `id` | Unique name of the note |
| `title`, `content` | The text you typed; `content` is always plain text |
| `formats` | Optional. Maps a line number, starting at 0, to `[start, end, styles]` |
| `color` | One of the 12 color names, in lower case |
| `tag` | `none`, `work`, `personal`, `urgent` or `ideas`; other tags are kept as they are |
| `isFavorite`, `isPinned` | Star and desktop pin |
| `pinnedPos`, `pinnedWidth`, `pinnedHeight` | Place and size of the pinned card |
| `customSize` | Editor size for this note |
| `fontStyle` | `clean` or `casual` |
| `reminderAt` | Optional. When the reminder is due |
| `reminderRepeat` | Optional. `daily`, `weekdays`, `weekly` or `monthly` |
| `reminderDay`, `reminderBase` | Day of the month, and the usual time while snoozed |
| `app` | Optional. App the note follows, such as `{ "exe": "excel.exe", "name": "Excel" }` |
| `updatedAt` | Last change |

Times are in milliseconds since 1970. Styles are `b`, `i`, `u` and `s`, so "today" is bold in the example. Offsets count from the start of the line's text, after any bullet or checkbox. Keeping styles separate means characters such as `*` in a note are never changed.

### Saved state

`app_state.json` holds these values:

| Field | Meaning |
| :--- | :--- |
| `activeNoteId`, `scrollPos` | Note that was open, and how far it was scrolled |
| `editorPos`, `editorSize`, `isMaximized` | Editor window |
| `dockSide`, `dockTop`, `isDockCollapsed` | Dock position; `dockTop` is `null` when centered |
| `currentTagFilter` | Active tag filter |
| `theme` | `dark`, `light` or `system` |
| `isSoundEnabled`, `isAlwaysOnTop` | Switches in settings |
| `displayId` | Chosen screen, or `null` for the main one |

### Safety measures

- The page runs without Node.js access and in an isolated context.
- A content security policy allows only the app's own scripts and blocks network requests from the page.
- Note text is escaped before it is shown, so pasted HTML can't run.
- Links open in the browser, never inside the app.

### Tests

| Command | Covers |
| :--- | :--- |
| `npm test` | 30 tests of note text, storage, time phrases and app detection: formatting, pasting, lists, links, export, damaged files, backups and trash |
| `npm run test:app` | 25 tests of the real app: typing, saving, quick capture, app notes, undo, tags, pins, click-through, search, reminders, settings and restart |

The app tests use a temporary folder, so your own notes are never touched. They don't cover switching between real apps, global hotkeys, returning to the previous app after quick capture, several screens, or switching start with Windows; check those by hand.

### Known limits

- Notes don't sync between computers and aren't encrypted.
- Images can't be added to notes.
- Only Windows is supported and tested.
- Reminders need the app to be running.
- Notes can follow an app, but not a single website or file.
- The global hotkeys can't be changed in settings.

### Contributing

1. Fork the project and create a branch.
2. Make your change and run `npm test` and `npm run test:app`.
3. Open a pull request.

## License

[MIT](LICENSE) © 2026 Sanah Naik
