export const STATUS_LABELS = { progress: 'In progress', completed: 'Completed', overdue: 'Overdue' };

// Prevents user text from being interpreted as HTML
export const escapeHTML = (text) => text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

// One color per category, shared by the list tags and the modal
export const CATEGORY_COLORS = {
  Work: '#e07a3a',
  Study: '#8d7ac9',
  Personal: '#e0609a',
  Health: '#2aa6a0',
  Finance: '#c9a227',
};