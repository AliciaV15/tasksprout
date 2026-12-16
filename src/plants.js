// One image per category, with a wilted version for overdue tasks
const FILES = { Work: 'bamboo', Study: 'bonsai', Personal: 'monstera', Health: 'aloe', Finance: 'pilea' };

export const plant = (category, status) => {
  const file = FILES[category] + (status === 'overdue' ? '-wilted' : '');
  return `<img class="plant" src="/plants/${file}.webp" width="256" height="256" alt="" decoding="async" />`;
};