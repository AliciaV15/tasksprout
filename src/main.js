// App entry point and user events
import '@fontsource-variable/figtree';
import './style.css';
import {
  tasks,
  CATEGORIES,
  day,
  addTask,
  updateTask,
  toggleTask,
  deleteTask,
  restoreTask,
  userName,
  setUserName,
} from './state.js';
import { CATEGORY_COLORS } from './utils.js';
import { render, view } from './ui.js';
import { harvest } from './dashboard.js';
import { toggleSound, playChime, playPlant } from './sound.js';
import { initMusic } from './music.js';

const $ = (selector) => document.querySelector(selector);
const dialog = $('#taskDialog');
const form = $('#taskForm');
const { title, category, due, notes } = form.elements;
const toast = $('#toast');

let editingId = null;
let removed = null;
let toastTimer;

const nameDialog = $('#nameDialog');
const nameForm = $('#nameForm');

category.innerHTML = CATEGORIES.map((name) => `<option>${name}</option>`).join('');

// Keeps the category dot and the date placeholder up to date
function syncFields() {
  category.parentElement.style.setProperty('--dot', CATEGORY_COLORS[category.value]);
  due.parentElement.classList.toggle('empty', !due.value);
}

// The same dialog creates and edits
function openForm(task) {
  editingId = task?.id ?? null;
  $('#formTitle').textContent = task ? 'Edit Task' : 'Plant a Task';
  $('#submitLabel').textContent = task ? 'Save Changes' : 'Plant Task';
  title.value = task?.title ?? '';
  category.value = task?.category ?? CATEGORIES[0];
  due.value = task?.due ?? '';
  notes.value = task?.notes ?? '';
  syncFields();
  dialog.showModal();
}

form.addEventListener('input', syncFields);

form.addEventListener('submit', () => {
  const data = {
    title: title.value.trim(),
    category: category.value,
    due: due.value,
    notes: notes.value.trim(),
  };
  if (editingId) {
    updateTask(editingId, data);
  } else {
    addTask(data);
    playPlant();
  }
  render();
});

$('#add').addEventListener('click', () => openForm());
$('#cancel').addEventListener('click', () => dialog.close());

$('#filters').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  view.filter = button.dataset.filter;
  render();
});

$('#search').addEventListener('input', (event) => {
  view.search = event.target.value;
  render();
});

// One listener handles the buttons of every row
$('#list').addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const { id } = button.closest('li').dataset;
  const index = tasks.findIndex((task) => task.id === id);
  const task = tasks[index];
  const { action } = button.dataset;

  if (action === 'edit') return openForm(task);

  if (action === 'toggle') {
    button.disabled = true;
    if (!task.completedAt) {
      playChime();
      await harvest(id);
    }
    view.completedId = task.completedAt ? null : id;
    toggleTask(id);
  }

  if (action === 'delete') {
    removed = { task, index };
    deleteTask(id);
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toast.hidden = true), 5000);
  }
  render();
});

$('#undo').addEventListener('click', () => {
  restoreTask(removed.task, removed.index);
  toast.hidden = true;
  render();
});

$('#stats').addEventListener('click', (event) => {
  const card = event.target.closest('[data-filter]');
  if (!card) return;
  view.filter = card.dataset.filter;
  render();
  $('.tasks').scrollIntoView({ behavior: 'smooth' });
});

$('#gardenFilter').addEventListener('change', (event) => {
  view.garden = event.target.value;
  view.expanded = false;
  render();
});

$('#garden').addEventListener('click', (event) => {
  if (event.target.closest('[data-more]')) {
    view.expanded = !view.expanded;
    return render();
  }
  const bed = event.target.closest('[data-id]');
  if (bed) openForm(tasks.find((task) => task.id === bed.dataset.id));
});

$('#avatar').addEventListener('click', () => {
  nameForm.elements.userName.value = userName;
  nameDialog.showModal();
});
$('#cancelName').addEventListener('click', () => nameDialog.close());
nameForm.addEventListener('submit', () => {
  setUserName(nameForm.elements.userName.value.trim());
  render();
});

$('#sound').addEventListener('click', () => {
  toggleSound();
  playChime(); // only plays when the sound was just turned on
  render();
});

initMusic();

render();
