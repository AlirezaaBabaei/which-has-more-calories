// Game rules, with no drawing or sound, so they can be tested on their own.
export const ROUNDS = 10;
export const LIVES = 3;
export const LEVELS = [
  { min: 200, max: Infinity },
  { min: 120, max: 199 },
  { min: 50, max: 119 },
  { min: 20, max: 49 },
  { min: 3, max: 19 },
];

export const gap = (a, b) => Math.abs(a.kcal - b.kcal);

export function pairsFor(foods, { min, max }) {
  const pairs = [];
  foods.forEach((a, i) => foods.slice(i + 1).forEach((b) => {
    if (gap(a, b) >= min && gap(a, b) <= max) pairs.push([a, b]);
  }));
  return pairs;
}

// Picks a pair for a level, showing the foods seen least often in this run first.
export function pickPair(foods, level, seen = new Map(), last = [], random = Math.random) {
  const pairs = pairsFor(foods, LEVELS[level - 1]).filter((p) => !p.some((f) => last.includes(f.id)));
  const uses = ([a, b]) => (seen.get(a.id) ?? 0) + (seen.get(b.id) ?? 0);
  const fewest = Math.min(...pairs.map(uses));
  const fresh = pairs.filter((p) => uses(p) === fewest);
  const pair = fresh[Math.floor(random() * fresh.length)];
  return random() < 0.5 ? pair : [pair[1], pair[0]];
}

export class Run {
  constructor(foods, { level = 1, endless = false, random = Math.random } = {}) {
    Object.assign(this, { foods, level, endless, random });
    this.lives = endless ? 1 : LIVES;
    this.streak = 0;
    this.longest = 0;
    this.results = [];
    this.seen = new Map();
    this.pair = [];
    this.picked = null;
    this.deal();
  }

  // Endless mode moves up one level after every four right answers.
  get difficulty() {
    return this.endless ? Math.min(LEVELS.length, 1 + Math.floor(this.streak / 4)) : this.level;
  }

  get right() { return this.results.filter(Boolean).length; }
  get failed() { return this.lives === 0; }
  get over() { return this.failed || (!this.endless && this.results.length === ROUNDS); }

  deal() {
    this.pair = pickPair(this.foods, this.difficulty, this.seen, this.pair.map((f) => f.id), this.random);
    this.pair.forEach((f) => this.seen.set(f.id, (this.seen.get(f.id) ?? 0) + 1));
    this.picked = null;
  }

  answer(index) {
    if (this.picked !== null || this.over) return null;
    this.picked = index;
    const correct = this.pair[index].kcal > this.pair[1 - index].kcal;
    this.results.push(correct);
    this.streak = correct ? this.streak + 1 : 0;
    this.longest = Math.max(this.longest, this.streak);
    if (!correct) this.lives -= 1;
    return correct;
  }

  next() {
    if (this.picked === null || this.over) return false;
    this.deal();
    return true;
  }
}
