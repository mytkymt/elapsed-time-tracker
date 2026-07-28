# Elapsed Time Tracker ⏱️

See at a glance how long it's been **since** anything — waking up, starting work, your last meal, your last break, your meds.

**▶ Live app: https://elapsed-time-tracker-eight.vercel.app/**

Not a stopwatch. The app stores only the *last time you did something* and shows the elapsed time since, computed on your device:

```
elapsed = now − last recorded time
```

Works in Japanese and English (toggle in the header; auto-detected on first visit).

## Why

Built around **ADHD time blindness** — specifically the author's own. A clock reading like "5:18" carries no felt sense of *where in the day* that moment is. And once a task starts, there's no internal sense of how long it's been running. The result: hours drift by unnoticed ("I just started" — three hours ago).

The app exists to make those two things visible at a glance — your position in the day, and the time elapsed since each activity — using ambient visual representations rather than numbers and alarms:

- **Blocks** — every 30 minutes of elapsed time stacks up as a visible block. "I just started" turns out to be four blocks ago.
- **Target frames** — set a target (e.g. 8h work day, 5h between meals) and the empty frame is drawn *in advance*; you watch it fill. Time past the target spills over in amber. No alarms, no guilt — you just see it.
- **Today band** — anchors on your wake-up record and shows where you are in your day ("60% of your day has passed — heading into evening").
- **Tab title** — the browser tab always shows the most relevant elapsed time, so it stays in view while you work.
- **No notifications by default.** Everything is passive and glanceable.

## Features

- Quick logging from one dialog — now, 15/30/60 min ago, today at…, or any date (scroll-wheel picker)
- Per-item history with edit and delete, 10-second undo, double-tap guard
- Custom items: name, button label, emoji icon, sort order, seconds display, target duration
- PWA — add to your phone's home screen, works offline
- Dark mode, keyboard operable, screen-reader labels
- Data lives in your browser's localStorage. Nothing is sent to a server.

## macOS menu bar companion

`macos/` contains **Elapsed**, a tiny Swift menu bar app that keeps the elapsed time visible at all times — the whole point for time blindness is not having to go look.

- Menu bar shows e.g. `💻 3h41m  🍚 2h10m` (over-target items first; updates every 30s)
- Left-click opens the full web UI in a popover; right-click: Refresh / Open in Browser / Items in Menu Bar (1–3) / Quit

Build it yourself (requires macOS 13+ and Xcode Command Line Tools — no full Xcode needed):

```bash
cd macos
./build.sh
cp -r build/Elapsed.app /Applications/
open /Applications/Elapsed.app
```

To package a zip for sharing: `./package-release.sh`. Note the app is ad-hoc signed; when opening a downloaded copy, macOS will warn — right-click → Open the first time. The app keeps its own data (a WKWebView localStorage), separate from your browser.

## Development

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # Vitest
npm run lint
npm run build
npm run icons      # regenerate PWA icons (scripts/gen-icons.mjs, no deps)
```

Stack: Next.js 16, React 19, TypeScript, Tailwind CSS 4, Vitest + Testing Library. No backend.

Layout:

```
src/
  lib/        pure logic: types, store, formatting, blocks/frames, day position, i18n catalog
  hooks/      useTracker (state + localStorage), useNow (clock tick)
  components/ TrackerApp, ActivityCard, dialogs, WheelColumn, DayBand, UndoToast
  app/        Next.js App Router
public/       manifest, service worker, icons
macos/        Swift menu bar app (SPM, no Xcode project)
```

Records are stored as ISO 8601 UTC and rendered in the device's timezone. The store layer (`src/lib/store.ts`) is pure functions with persistence isolated in `src/lib/storage.ts`, so a future sync backend (Supabase auth + DB, multi-device) can replace it without touching the UI.

## Roadmap

- Multi-device sync (Supabase) — currently each device keeps its own data
- Deadline-type items (visual countdown, TimeTimer-style)
- iOS home screen / lock screen widgets

## License

[MIT](LICENSE)
