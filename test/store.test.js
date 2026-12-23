import test from 'node:test';
import assert from 'node:assert/strict';
import { load, save } from '../js/store.js';

const KEY = 'which-has-more-calories';
const START = { unlocked: 1, endless: false, best: 0, scores: {}, muted: false };

function useStorage(saved) {
  const items = new Map(saved === undefined ? [] : [[KEY, saved]]);
  globalThis.localStorage = {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => items.set(key, value),
  };
}

test('a first visit starts at level 1', () => {
  useStorage();
  assert.deepEqual(load(), START);
});

test('saved progress comes back', () => {
  useStorage();
  const progress = { unlocked: 4, endless: false, best: 12, scores: { 1: 9, 2: 8, 3: 10 }, muted: true };
  save(progress);
  assert.deepEqual(load(), progress);
});

test('older saves without every field get the missing defaults', () => {
  useStorage('{"unlocked":3}');
  assert.deepEqual(load(), { ...START, unlocked: 3 });
});

test('a damaged save starts over instead of breaking the game', () => {
  useStorage('{not json');
  assert.deepEqual(load(), START);
});

test('the game still works when storage is blocked', () => {
  const blocked = () => { throw new Error('blocked'); };
  globalThis.localStorage = { getItem: blocked, setItem: blocked };
  assert.deepEqual(load(), START);
  assert.doesNotThrow(() => save(START));
});
