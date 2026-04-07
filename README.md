# NTASK — Nothing Phone Todo App

> A Nothing Phone 2a Plus signature-style task manager PWA. Dot-matrix typography, Glyph red accents, dark/light mode, fully offline-capable.

![NTASK Preview](icon-512.svg)

## ✦ Features

- **Nothing Phone aesthetic** — dot-matrix font, Glyph red (#ff2d2d), monochrome brutalism
- **Dark & Light mode** — auto-detects system preference, toggleable
- **PWA installable** — Add to Home Screen on Nothing Phone (acts like a native app)
- **Full offline support** — Service Worker caches all assets
- **Task management** — Add, edit, delete, complete tasks
- **Priority levels** — 🔴 High / 🟡 Mid / 🟢 Low with color-coded left border
- **Categories** — Work, Personal, Study, Health, Other (color-tagged)
- **Due dates** — With overdue flashing indicator
- **Daily Focus** — Pin up to 3 tasks as your focus (⬡ glyph button)
- **Streak tracker** — 7-day dot streak bar, counts days you completed tasks
- **Stats panel** — Total / Done / Focus / Overdue + progress bar
- **Voice input** — Tap 🎙 to dictate tasks (Web Speech API)
- **Swipe gestures** — Swipe right to complete, left to delete
- **Export to CSV** — Download all tasks as a spreadsheet
- **localStorage persistence** — Data never leaves your device

## ✦ How to Install on Nothing Phone 2a Pro

1. Open Chrome on your phone
2. Go to your GitHub Pages URL (e.g. `https://yourusername.github.io/nothing-todo`)
3. Tap the **⋮ menu → Add to Home Screen**
4. Name it `NTASK` and tap Add
5. It now appears on your home screen as a standalone app

## ✦ Deploy to GitHub Pages

```bash
# 1. Create a new repo on GitHub named: nothing-todo

# 2. Clone and add files
git clone https://github.com/YOURUSERNAME/nothing-todo.git
cd nothing-todo

# 3. Copy all project files into this folder

# 4. Push
git add .
git commit -m "initial: NTASK Nothing Todo PWA"
git push origin main

# 5. Enable GitHub Pages
# Go to repo Settings → Pages → Source: Deploy from branch → main → / (root) → Save
# Your app will be live at: https://YOURUSERNAME.github.io/nothing-todo
```

## ✦ File Structure

```
nothing-todo/
├── index.html       # App shell
├── style.css        # Nothing-style design system
├── app.js           # All logic (tasks, storage, voice, swipe)
├── sw.js            # Service Worker (offline support)
├── manifest.json    # PWA manifest (installable)
├── icon-192.svg     # App icon 192px
├── icon-512.svg     # App icon 512px
└── README.md        # This file
```

## ✦ Tech Stack

- Pure HTML + CSS + Vanilla JS (zero dependencies)
- Web Storage API (localStorage)
- Web Speech API (voice input)
- Service Worker (offline PWA)
- Google Fonts: Share Tech Mono + Rajdhani

## ✦ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| Enter (in add input) | Add task |
| Enter (in edit modal) | Save edit |
| Escape | Close modal |

## ✦ Roadmap (Phase 2)

- [ ] Recurring tasks (daily/weekly)
- [ ] Widget-mode `/widget` URL showing only today's focus
- [ ] Notification reminders
- [ ] Cloud sync via GitHub Gist
- [ ] Subtasks

---

Built with Nothing signature style. Made for Nothing Phone 2a Plus.
