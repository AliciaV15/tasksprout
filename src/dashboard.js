import { tasks, statusOf, day } from './state.js';
import { plant } from './plants.js';
import { escapeHTML, STATUS_LABELS } from './utils.js';

const $ = (selector) => document.querySelector(selector);

const CARDS = [
  { status: 'progress', label: 'Tasks in progress', icon: '🌱', filter: 'Progress' },
  { status: 'completed', label: 'Completed', icon: '✓', filter: 'Completed' },
  { status: 'overdue', label: 'Overdue', icon: '!', filter: 'Overdue' },
];

function renderStats() {
  $('#stats').innerHTML = CARDS.map(({ status, label, icon, filter }) => `
    <button type="button" class="card stat is-${status}" data-filter="${filter}">
      <span class="stat-icon">${icon}</span>
      <span><strong>${tasks.filter((task) => statusOf(task) === status).length}</strong>${label}</span>
      <span aria-hidden="true">›</span>
    </button>`).join('');
}

function renderProgress() {
  const done = tasks.filter((task) => task.completedAt);
  const percent = tasks.length ? Math.round((done.length / tasks.length) * 100) : 0;

  // Tasks completed on each of the last 7 days
  const dates = [-6, -5, -4, -3, -2, -1, 0].map((offset) => day(offset));
  const counts = dates.map((date) => done.filter((task) => task.completedAt === date).length);
  const max = Math.max(1, ...counts);
  const points = counts.map((count, i) => [15 + i * 38, 70 - (count / max) * 55]);

  $('#progress').innerHTML = `
    <h2>Your weekly progress</h2>
    <div class="summary">
      <p><strong>${percent}%</strong>of your tasks completed</p>
      <div class="ring" style="--percent: ${percent}%">🌿</div>
    </div>
    <svg class="chart" viewBox="0 0 260 95" role="img" aria-label="Completed in the last 7 days: ${counts.join(', ')}">
      <polyline points="${points.join(' ')}" fill="none" stroke="#24584a" stroke-width="2"/>
      ${points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#24584a"/>`).join('')}
      ${dates.map((date, i) => `<text x="${11 + i * 38}" y="90">${new Date(`${date}T00:00`).toLocaleDateString('en-US', { weekday: 'narrow' })}</text>`).join('')}
    </svg>`;
}

// Only pending tasks live in the garden, the most urgent first
function renderGarden(view) {
  const pending = tasks
    .filter((task) => !task.completedAt && (view.garden === 'All' || task.category === view.garden))
    .sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999'));
  const limit = window.matchMedia('(max-width: 640px)').matches ? 4 : 8;
  const shown = view.expanded ? pending : pending.slice(0, limit);

  const beds = shown.map((task) => {
    const status = statusOf(task);
    return `
      <button type="button" class="bed is-${status}" data-id="${task.id}" data-title="${escapeHTML(task.title)}">
        ${plant(task.category, status)}
        <span class="bed-title">${escapeHTML(task.title)}</span>
        <span class="badge">${STATUS_LABELS[status]}</span>
      </button>`;
  }).join('');

  const more = pending.length > limit
    ? `<button type="button" class="more" data-more>${view.expanded ? 'Show less' : `+${pending.length - limit} more`}</button>`
    : '';

  $('#garden').innerHTML = beds + more || '<p>Your garden is clear 🎉</p>';
}

export function renderDashboard(view) {
  renderStats();
  renderProgress();
  renderGarden(view);
}

// The plant shrinks and its leaves fly to the progress ring
export async function harvest(id) {
  const bed = $(`#garden [data-id="${id}"]`);
  if (!bed || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const from = bed.getBoundingClientRect();
  const to = $('.ring').getBoundingClientRect();

  for (let i = 0; i < 6; i++) {
    const leaf = document.createElement('span');
    leaf.className = 'flying-leaf';
    leaf.textContent = '🍃';
    document.body.append(leaf);
    const x = from.left + from.width / 2 + (i - 3) * 12;
    const y = from.top + 30;
    leaf.animate(
      [
        { transform: `translate(${x}px, ${y}px)` },
        { transform: `translate(${x + (i - 3) * 30}px, ${y - 60}px) rotate(120deg)`, offset: 0.35 },
        { transform: `translate(${to.left + to.width / 2}px, ${to.top + to.height / 2}px) scale(.4) rotate(360deg)` },
      ],
      { duration: 900, delay: i * 60, easing: 'ease-in-out', fill: 'both' }
    ).onfinish = () => leaf.remove();
  }

  await bed.animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(1.15)', offset: 0.3 }, { transform: 'scale(0)', opacity: 0 }],
    { duration: 700, fill: 'forwards' }
  ).finished;
}