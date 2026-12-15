export const STATUS_LABELS = { progress: 'In progress', completed: 'Completed', overdue: 'Overdue' };

// Prevents user text from being interpreted as HTML
export const escapeHTML = (text) => text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);