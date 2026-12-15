# TaskSprout 🌿

A task manager that grows a garden as you get things done. Every pending task is a plant, and when you complete it the plant is harvested.

**Live demo:** [add your Vercel URL here]

## Features

- Create, read, update and delete tasks (full CRUD)
- 5 categories (Work, Study, Personal, Health, Finance), due dates and notes
- Mark tasks complete with a harvest animation
- Filter by status (All, Active, Completed, Overdue) and search by title
- Overdue tasks first, then the closest due date, completed tasks last
- Weekly progress, task counters and a garden limited to the most urgent plants
- Data saved in the browser with localStorage
- Responsive design and reduced-motion support

## Tech stack

JavaScript (ES6+ modules), DOM manipulation, localStorage API, CSS transitions, Vite

## Getting started

```bash
npm install
npm run dev
```

## Project structure

- `src/state.js` – `tasks` array, CRUD functions and business rules
- `src/storage.js` – `saveToLocalStorage()` and `loadFromLocalStorage()`
- `src/ui.js` – task list rendering, filters and sorting
- `src/dashboard.js` – counters, weekly progress, garden and animations
- `src/plants.js` – plant image per category
- `src/main.js` – events

## Notes

Data lives in each visitor's browser, so there are no accounts and tasks do not sync between devices.
