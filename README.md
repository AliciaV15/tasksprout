# TaskSprout 🌿

A task manager that grows a garden as you get things done. Every pending task is a plant, and when you complete it the plant is harvested.

**Live demo:** [(https://tasksprout-xi.vercel.app)]

![TaskSprout screenshot](docs/screenshot.png)

## Features

- Full CRUD: create, read, update and delete tasks, with undo after deleting
- 5 categories (Work, Study, Personal, Health, Finance), each with its own plant, plus due dates and notes
- Filter by status (All, Active, Completed, Overdue) and search by title
- Smart ordering: overdue tasks first, then the closest due date, completed tasks last
- Garden view limited to the most urgent plants, with a "+N more" tile and full-name tooltips
- Animations: harvest effect when completing a task and smooth list reordering
- Sound effects (create and complete) with a mute button
- Lofi music player built on the YouTube IFrame API, with automatic backup videos
- Weekly progress chart and task counters
- Data saved in the browser with localStorage
- Responsive, keyboard friendly and reduced-motion aware
- Lighthouse score of 100 in performance, accessibility, best practices and SEO

## Tech stack

JavaScript (ES6+ modules), DOM manipulation, localStorage API, CSS transitions and Web Animations API, Web Audio API, YouTube IFrame API, Vite

## Requirements checklist

| Requirement | Where |
|---|---|
| Task CRUD | `src/state.js`, `src/main.js` |
| Categories, due dates, mark complete | Task dialog and `src/ui.js` |
| Filter by status | `src/ui.js` (`getVisibleTasks`) |
| Persistence in localStorage | `src/storage.js` (`saveToLocalStorage`, `loadFromLocalStorage`) |
| State array `tasks = []` | `src/state.js` |
| Quick search filtering | Search box in `src/ui.js` |
| Completion animations | `src/dashboard.js` (`harvest`) and list animation in `src/ui.js` |

## Getting started

```bash
npm install
npm run dev
```

Other commands:

```bash
npm run build     # production build
npm run preview   # preview the production build
node scripts/optimize-plants.mjs   # regenerate the optimized plant images
```

## Project structure

```text
src/
├── main.js        events and app startup
├── state.js       tasks array, CRUD functions and business rules
├── storage.js     saveToLocalStorage() and loadFromLocalStorage()
├── ui.js          task list, filters, sorting and header
├── dashboard.js   counters, weekly progress, garden and harvest animation
├── plants.js      plant image for each category
├── sound.js       sound effects (Web Audio API)
├── music.js       lofi player (YouTube IFrame API)
└── utils.js       shared helpers and category colors
public/plants/     optimized WebP plant images
art/               original plant illustrations
scripts/           image optimization script
```

## Notes

- Data lives in each visitor's browser, so there are no accounts and tasks do not sync between devices.
- The music player loads YouTube only when it is opened, and its videos can be changed in `src/music.js`.