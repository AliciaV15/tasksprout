// localStorage helpers
// try/catch covers private mode, full storage and corrupted data
export function saveToLocalStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Could not save data', error);
  }
}

export function loadFromLocalStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch (error) {
    console.error('Could not load data', error);
    return null;
  }
}