import { tasks, statusOf, day, userName } from './state.js';
import { renderDashboard } from './dashboard.js';
import { plant } from './plants.js';
import { escapeHTML, STATUS_LABELS, CATEGORY_COLORS } from './utils.js';
import { soundOn } from './sound.js';

// const STATUS_LABELS = { progress: 'In progress', completed: 'Completed', overdue: 'Overdue' };
// // Temporary icons, step 9 replaces them with plants
// const ICONS = { Work: '🎋', Study: '🌳', Personal: '🌿', Health: '🪴', Finance: '🍀' };

const list = document.querySelector('#list');

// Prevents user text from being interpreted as HTML
// const escapeHTML = (text) => text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

const sound = document.querySelector('#sound');
sound.textContent = soundOn ? '🔊' : '🔇';
sound.setAttribute('aria-pressed', soundOn);
const SOUND_ON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const SOUND_OFF =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 9.5l5 5m0-5l-5 5" stroke="#c33a3f" stroke-width="2" stroke-linecap="round"/></svg>';

const formatDate = (iso) =>
  new Date(`${iso}T00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

function timeLeft(task, status) {
  if (status === 'completed') return 'Done';
  if (status === 'overdue') return 'Overdue';
  if (!task.due) return 'No date';
  const days = Math.round((new Date(task.due) - new Date(day())) / 86400000);
  if (days === 0) return 'Today';
  return days === 1 ? '1 day' : `${days} days`;
}

function taskTemplate(task) {
  const status = statusOf(task);
  const date = task.due ? ` • ${formatDate(task.due)}` : '';
  const note = task.notes ? `<small class="task-note">${escapeHTML(task.notes)}</small>` : '';
  return `
    <li class="task is-${status}" data-id="${task.id}" data-category="${task.category}">
      <span class="task-icon" aria-hidden="true">${plant(task.category, status)}</span>
      <div class="task-info">
        <strong>${escapeHTML(task.title)}</strong>
        <small><span class="category-tag" style="--tag: ${CATEGORY_COLORS[task.category]}">${task.category}</span>${date}</small>
        ${note}
      </div>
      <span class="task-time">◷ ${timeLeft(task, status)}</span>
      <span class="badge">${STATUS_LABELS[status]}</span>
      <div class="task-actions">
        <button type="button" data-action="toggle" aria-label="Toggle complete" aria-pressed="${status === 'completed'}">✓</button>
        <button type="button" data-action="edit" aria-label="Edit task">✎</button>
        <button type="button" data-action="delete" aria-label="Delete task">🗑</button>
      </div>
    </li>`;
}

export const view = {
  filter: 'All',
  search: '',
  completedId: null,
  garden: 'All',
  expanded: false,
};

// Overdue first, then in progress, completed last
const STATUS_ORDER = { overdue: 0, progress: 1, completed: 2 };

function sortTasks(a, b) {
  const byStatus = STATUS_ORDER[statusOf(a)] - STATUS_ORDER[statusOf(b)];
  if (byStatus) return byStatus;
  // Within each group, the closest due date goes first and tasks without a date go last
  return (a.due || '9999').localeCompare(b.due || '9999');
}

function getVisibleTasks() {
  const text = view.search.trim().toLowerCase();
  return tasks
    .filter((task) => {
      const status = statusOf(task);
      const matchesFilter =
        view.filter === 'All' ||
        (view.filter === 'Active' ? status !== 'completed' : status === view.filter.toLowerCase());
      return matchesFilter && task.title.toLowerCase().includes(text);
    })
    .sort(sortTasks);
}

function renderList() {
  const visible = getVisibleTasks();

  // Remember where each row is before the list changes
  const before = new Map(
    [...list.children].map((li) => [li.dataset.id, li.getBoundingClientRect().top]),
  );

  list.innerHTML = visible.length ? visible.map(taskTemplate).join('') : '<li>No tasks here.</li>';

  animateRows(before);
  list.querySelector(`[data-id="${view.completedId}"]`)?.classList.add('just-completed');
  view.completedId = null;
}

// Rows slide from their old position to the new one
function animateRows(before) {
  if (!before.size || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  for (const li of list.children) {
    if (!li.dataset.id) continue;
    const oldTop = before.get(li.dataset.id);

    if (oldTop === undefined) {
      li.animate(
        [
          { opacity: 0, transform: 'translateY(-8px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 300 },
      );
      continue;
    }
    const distance = oldTop - li.getBoundingClientRect().top;
    if (distance) {
      li.animate([{ transform: `translateY(${distance}px)` }, { transform: 'none' }], {
        duration: 500,
        easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
      });
    }
  }
}

function renderFilters() {
  document.querySelectorAll('#filters button').forEach((button) => {
    button.classList.toggle('active', button.dataset.filter === view.filter);
  });
}

function renderHeader() {
  const hour = new Date().getHours();
  const moment = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
  document.querySelector('#greeting').textContent =
    `Good ${moment}${userName ? `, ${userName}` : ''} `;
  document.querySelector('#avatar').textContent = userName ? [...userName][0].toUpperCase() : '☺';
  const sound = document.querySelector('#sound');
  sound.innerHTML = soundOn ? SOUND_ON : SOUND_OFF;
  sound.classList.toggle('muted', !soundOn);
  sound.setAttribute('aria-pressed', soundOn);
  sound.title = soundOn ? 'Mute sounds' : 'Turn sounds on';
}

export function render() {
  renderHeader();
  renderFilters();
  renderList();
  renderDashboard(view);
}
