// Progress is kept in this browser only. The game still works if storage is blocked.
const KEY = 'which-has-more-calories';
const START = { unlocked: 1, endless: false, best: 0, scores: {}, muted: false };

export function load() {
  try { return { ...START, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return { ...START }; }
}

export function save(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage is blocked */ }
}
