// One image per category, stored in public/plants
const FILES = { Work: 'bamboo', Study: 'bonsai', Personal: 'monstera', Health: 'aloe', Finance: 'pilea' };

export const plant = (category, status) =>
  `<img class="plant ${status === 'overdue' ? 'wilted' : ''}" src="/plants/${FILES[category]}.png" alt="" />`;