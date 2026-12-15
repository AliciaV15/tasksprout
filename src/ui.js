import { tasks, statusOf, day, userName } from './state.js';
import { renderDashboard, } from './dashboard.js';
import { plant } from './plants.js';
import { escapeHTML, STATUS_LABELS, CATEGORY_COLORS } from './utils.js';

// const STATUS_LABELS = { progress: 'In progress', completed: 'Completed', overdue: 'Overdue' };
// // Temporary icons, step 9 replaces them with plants
// const ICONS = { Work: '🎋', Study: '🌳', Personal: '🌿', Health: '🪴', Finance: '🍀' };

const list = document.querySelector('#list');

// Prevents user text from being interpreted as HTML
// const escapeHTML = (text) => text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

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

export const view = { filter: 'All', search: '', completedId: null, garden: 'All', expanded: false };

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
  list.innerHTML = visible.length ? visible.map(taskTemplate).join('') : '<li>No tasks here.</li>';
  // Animate the task that was just completed
  list.querySelector(`[data-id="${view.completedId}"]`)?.classList.add('just-completed');
  view.completedId = null;
}

function renderFilters() {
  document.querySelectorAll('#filters button').forEach((button) => {
    button.classList.toggle('active', button.dataset.filter === view.filter);
  });
}

function renderHeader() {
  const hour = new Date().getHours();
  const moment = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
  document.querySelector('#greeting').textContent = `Good ${moment}${userName ? `, ${userName}` : ''} `;
  document.querySelector('#avatar').textContent = userName ? [...userName][0].toUpperCase() : '☺';
}

export function render() {
  renderHeader();
  renderFilters();
  renderList();
  renderDashboard(view);
}