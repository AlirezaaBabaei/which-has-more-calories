import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { FOODS, INGREDIENTS } from '../js/foods.js';
import { LEVELS, LIVES, ROUNDS, Run, gap, pairsFor } from '../js/game.js';

const best = (run) => (run.pair[0].kcal > run.pair[1].kcal ? 0 : 1);

test('every food has a picture, a weight, calories and two field colors', () => {
  assert.equal(new Set(FOODS.map((f) => f.id)).size, FOODS.length);
  for (const f of FOODS) {
    assert.ok(existsSync(new URL(`../food/${f.id}.svg`, import.meta.url)), f.id);
    assert.ok(f.grams > 0 && f.kcal > 0, f.id);
    assert.equal(new Set(f.colors).size, 2, f.id);
  }
});

test('ingredient grams and calories add up', () => {
  for (const f of FOODS.filter((x) => x.ingredients.length)) {
    assert.equal(f.ingredients.reduce((s, i) => s + i.grams, 0), f.grams, f.id);
    const kcal = f.ingredients.reduce((s, i) => s + i.grams * INGREDIENTS[i.key][1] / 100, 0);
    assert.equal(Math.round(kcal), f.kcal, f.id);
  }
});

test('every level has plenty of pairs', () => {
  LEVELS.forEach((l, i) => assert.ok(pairsFor(FOODS, l).length >= 40, `level ${i + 1}`));
});

test('rounds stay inside the calorie gap and never repeat a food back to back', () => {
  for (let level = 1; level <= LEVELS.length; level++) {
    for (let n = 0; n < 200; n++) {
      const run = new Run(FOODS, { level });
      let last = [];
      do {
        const g = gap(...run.pair);
        assert.ok(g >= LEVELS[level - 1].min && g <= LEVELS[level - 1].max);
        assert.ok(!run.pair.some((f) => last.includes(f.id)));
        last = run.pair.map((f) => f.id);
        run.answer(best(run));
      } while (run.next());
      assert.equal(run.results.length, ROUNDS);
      assert.equal(run.longest, ROUNDS);
      assert.ok(run.over && !run.failed);
    }
  }
});

test('three misses end a level, one miss ends endless mode', () => {
  const run = new Run(FOODS, { level: 2 });
  for (let i = 0; i < LIVES; i++) { assert.equal(run.answer(1 - best(run)), false); run.next(); }
  assert.ok(run.failed && run.over);
  assert.equal(run.results.length, LIVES);

  const endless = new Run(FOODS, { endless: true });
  for (let i = 0; i < 30; i++) { assert.equal(endless.answer(best(endless)), true); assert.ok(endless.next()); }
  assert.equal(endless.difficulty, 5);
  endless.answer(1 - best(endless));
  assert.ok(endless.over);
  assert.equal(endless.longest, 30);
});

test('a round can be answered only once', () => {
  const run = new Run(FOODS);
  run.answer(0);
  assert.equal(run.answer(1), null);
  assert.equal(run.results.length, 1);
});
