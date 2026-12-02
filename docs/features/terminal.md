# Terminal

Gamut has a terminal built into the app, so you can run commands right next to your
code instead of switching to a separate terminal window. Each pane is backed by a real
PTY — a genuine terminal session, not just a box that echoes command output — so colors
and full-screen programs behave exactly as they would in your regular terminal app.
Every terminal you open lives in one list, whatever group you opened it from, and the
sidebar rail shows them all at once. Sessions survive switching tabs and groups — a
long-running build or `tail -f` keeps going while the terminal is hidden.

## Opening & toggling

- Toggle the pane with <code>⌘/Ctrl+&#96;</code> or the terminal icon in the group rail.
  Its open/closed state is remembered per group.
- **New tab** — the **+** in the tab bar or `⌘/Ctrl+T`. The working directory is the repo
  selected in the active group; when none is selected it falls back to the **New terminal
  directory** setting (**Settings → Terminal**) — the first repo (default) or the group's
  bound folder. The title defaults to the repo or group name.
- **From a repo** — `⌘/Ctrl+click` a repo name (or its hover terminal icon) opens a
  terminal at that repo.
- **From a group** — the terminal icon in the sidebar header opens a terminal at a
  folder-bound group's own folder.

## Maximize & restore

- **Maximize** the pane with the ⤢ button in the tab-bar controls (or
  <code>⌘/Ctrl+⇧+&#96;</code>). The terminal grows to fill the whole content area —
  the repository sidebar and the active view collapse, leaving only the top tab bar so
  you can still switch views or unmaximize.
- **Restore** with the same button (now ⤡) or shortcut to return the pane to its
  previous height.
- Maximize is independent of open/close: restoring keeps the terminal open, and hiding
  the pane (the **×** or <code>⌘/Ctrl+&#96;</code>) clears the maximized state so it
  reopens at its normal split height. The maximized state is not persisted across
  restarts.

## Tabs & splits

- Click a terminal in the sidebar rail to activate it, or step through the list with
  `⌘/Ctrl+⇧+]` / `⌘/Ctrl+⇧+[`. While the terminal is focused, `Ctrl+Tab` /
  `Ctrl+⇧+Tab` also cycle to the next / previous terminal (with two or more terminals).
  Every binding walks the same single list, in the order the rail shows it, wrapping from
  the last terminal back to the first. `⌘/Ctrl+⌥+1`…`9` jumps by position in that list
  (`9` is the last one).
- **Reorder** — drag a terminal row in the sidebar rail and drop it before or after any
  other row; an insertion line shows where it'll land. You can arrange the list however
  you like: terminals aren't grouped or sorted for you, and a terminal from one repo can
  sit anywhere among the others. Reordering never changes which terminal is active and
  never disturbs a running pane. A terminal keeps the group it was opened in — that's
  what the second line of its row names — no matter where you move it.
- **Split** the active tab to show panes side-by-side; close a split with its **×**
  (shown only when a tab has more than one pane). A tab's title shows a pane count when
  split (e.g. `repo ×2`).
- Close a tab with the **×** on the tab.

## Shell & behaviour

- Opens your normal login shell — the same one you'd get from Terminal.app or your
  usual terminal (`$SHELL` on Unix, `cmd.exe` on Windows) — with `TERM=xterm-256color`
  set, so colors and full-screen apps work correctly.
- Rendered with [xterm.js](https://xtermjs.org/), the same terminal library many other
  apps use: 256-color support, copy/paste, text selection, 5000 lines of scrollback
  (the history of earlier output you can scroll up to revisit), and colors that adapt
  to your theme.
- Panes are kept alive across tab/group switches, so running processes aren't
  interrupted. When a shell exits, the pane shows **[process exited]** with a **Restart**
  button. All sessions are killed on app close.

When nothing is open: *"No terminals open"* (or a prompt to add a repo / bind a folder
first).

## Links

- Hold ⌘ or Ctrl and click a link to open it. A plain click selects text.
- The app finds two kinds of URL links:
  - Plain `http(s)` URLs in the output text (the web-links addon).
  - OSC 8 hyperlinks, which programs such as some CLIs send with their own link text.
- Both kinds use the same click handler. The xterm `linkHandler` option sets the handler
  for OSC 8 links. Without this option, xterm calls `window.confirm()`. The webview
  ignores that call, so the click does nothing.
- Only `http` and `https` links open. The handler checks the scheme itself.
- An OSC 8 link can show text that is not its real target. A hover shows the real
  target as a tooltip, so you can check it before you click.

## Session restore

The terminal **layout** — your terminals in order, with their splits, working
directories and titles — is saved as you work and reopened on the next launch, so a quit or crash doesn't mean
rebuilding your workspace by hand. On launch each pane respawns a **fresh** shell in its
saved directory (the previous shells are gone, so this is a re-open, not a literal process
resume).

- **Scrollback and running processes are not restored** — respawned panes start empty.
- **Moved/deleted directories** fall back gracefully: a pane whose saved directory no
  longer exists opens in your home directory instead of failing.
- Toggle it under **Settings → Terminal → Restore sessions on launch** (on by default).
  Turn it off to start every launch with a clean slate.

## Activity indicator

Because hidden panes keep running, Gamut surfaces background activity so you don't have to
hunt for it. A pane is flagged with unseen activity when — *while you're not looking at it*
— it prints output, rings the terminal bell (the beep some programs trigger, `\a`), or its
shell process exits. The flag shows as a small dot:

- on the pane's **tab**, while that tab is inactive;
- on each **split pane** that changed, so a split tab shows *which* pane has activity;
- on the **Groups** list entry for any group whose terminals have activity;
- on the **terminal toggle** icon when the sidebar is hidden and any terminal has
  activity.

The dot is colored by the most salient event: blue for output, amber for a bell, red for a
process exit. It clears the moment the pane comes into view (its group and tab are selected,
the panel is open, and it's the focused pane). The pane you're currently viewing never
badges itself.

Each session in the sidebar terminal list, and the terminal header, also shows a status
dot. The dot pulses while the session is working: its terminal printed output within the
last two seconds. When the session is idle, the dot is static: grey when nothing is
pending, blue when it has unseen output. A pending bell or exit replaces the dot colour with
amber or red. Output that arrives right after a keystroke or a resize is treated as echo or
a redraw, so typing and resizing do not make a session look busy.

The dot follows output, not processes, so it has two limits:

- A silent command (for example `sleep 60`) shows as idle.
- A remote shell with echo slower than a quarter second can look busy while you type.

## Notifications

On top of the visual dot, a background pane can also pull you back with a **sound** and an
optional **desktop notification** — useful when Gamut is in another tab, another group, or
behind another app. These fire only on the two *discrete* events — a **process exit** and a
**terminal bell** — never on plain output, so a chatty background process can't spam you
(bursts are coalesced into at most one cue every 400 ms). The pane you're currently looking
at is suppressed (you can already see it), while its visual activity dot is unaffected.

Configure it under **Settings → Notifications** (⌘,):

- **Play sound on terminal events** — master toggle for the audible cue (on by default).
- **Notify on process exit** / **Notify on terminal bell** — pick which events fire.
- **Sound** — choose from the built-in tones (Chime, Ping, Blip, Knock, Alert) or pick
  **Custom…** to use your own audio file (`.wav`, `.mp3`, `.ogg`, `.m4a`, `.aac`, `.flac`).
  A **Test** button previews the current choice. Built-in tones are synthesized in-app;
  a custom file is read on demand and capped at 8 MB.
- **Show desktop notification** — also post a native OS notification (off by default). It
  asks for notification permission when enabled and respects the OS Do-Not-Disturb state;
  clicking the notification focuses Gamut and reveals the originating terminal and pane.

## Behind the scenes

*For contributors — where this feature lives in the code.*

`src/features/terminal/TerminalPane.tsx` talks to the terminal commands in the Rust
backend. IPC commands: `terminalSpawn`, `terminalWrite`, `terminalResize`,
`terminalKill`; the backend emits a `terminal-exit` event when a shell exits. PTYs are
read on a dedicated thread and tracked in `AppState` (see
[Architecture](../ARCHITECTURE.md)). Per-pane unseen-activity flags live in the UI store
(`termActivity` in `src/store/ui.ts`) and drive the activity dots in the tab bar and
group rail (`src/features/terminal/activity.tsx`). Per-pane working state lives in
`termBusy`, fed by the output timer in `src/features/terminal/busyTracker.ts`.

The same bell/exit events drive notifications via `src/features/terminal/notify.ts`:
built-in sounds are synthesized with the Web Audio API (no bundled assets), while a custom
sound file is read through the `read_audio_file` command (`src-tauri/src/commands/files.rs`,
which rejects non-audio extensions and caps the size) and decoded with the Web Audio API —
so no asset-protocol scope is needed. Desktop notifications go
through [`tauri-plugin-notification`](https://v2.tauri.app/plugin/notification/) (registered
in `src-tauri/src/lib.rs` with the `notification:default` capability). Preferences live in
`src/lib/settings.ts` (`terminalNotify*` keys) and are edited in the **Notifications** pane
of the Settings dialog.

---

See also: [Repositories](repositories.md) · [Keyboard shortcuts](../keyboard-shortcuts.md) · [documentation hub](../README.md)
