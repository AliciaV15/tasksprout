import { saveToLocalStorage, loadFromLocalStorage } from './storage.js';

const STORAGE_KEY = 'tasksprout.tasks';

export const CATEGORIES = ['Work', 'Study', 'Personal', 'Health', 'Finance'];

export let tasks = [];

// Local date as YYYY-MM-DD, shifted by a number of days
export function day(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toLocaleDateString('en-CA');
}

const createTask = ({ title, category, due = '', notes = '' }) => ({
  id: crypto.randomUUID(),
  title,
  category,
  due,
  notes,
  completedAt: null,
});

// Every change goes through here, so it is always saved
function commit(nextTasks) {
  tasks = nextTasks;
  saveToLocalStorage(STORAGE_KEY, tasks);
}

// Create
export const addTask = (data) => commit([...tasks, createTask(data)]);

// Update
export const updateTask = (id, changes) =>
  commit(tasks.map((task) => (task.id === id ? { ...task, ...changes } : task)));

export const toggleTask = (id) =>
  commit(
    tasks.map((task) =>
      task.id === id ? { ...task, completedAt: task.completedAt ? null : day() } : task
    )
  );

// Delete and undo
export const deleteTask = (id) => commit(tasks.filter((task) => task.id !== id));
export const restoreTask = (task, index) => commit(tasks.toSpliced(index, 0, task));

export function statusOf(task) {
  if (task.completedAt) return 'completed';
  return task.due && task.due < day() ? 'overdue' : 'progress';
}
// Read: load saved tasks, or create examples on the first visit
const saved = loadFromLocalStorage(STORAGE_KEY);

commit(
  Array.isArray(saved)
    ? saved
    : [
        createTask({ title: 'Web project', category: 'Work', due: day(4) }),
        createTask({ title: 'Review JavaScript modules', category: 'Study', due: day(5) }),
        createTask({ title: 'Pay the internet bill', category: 'Personal', due: day(-2) }),
        createTask({ title: 'Go for a run', category: 'Health', due: day(1) }),
        createTask({ title: 'Plan monthly budget', category: 'Finance', due: day(7) }),
      ]
);

// User name, shown in the greeting
const NAME_KEY = 'tasksprout.name';
export let userName = loadFromLocalStorage(NAME_KEY) ?? '';

export function setUserName(name) {
  userName = name;
  saveToLocalStorage(NAME_KEY, name);
}