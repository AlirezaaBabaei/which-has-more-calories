import { expect, test } from '@playwright/test';
import { FOODS } from '../js/foods.js';

const KCAL = Object.fromEntries(FOODS.map((f) => [f.name, f.kcal]));
const title = (page) => page.getByRole('heading', { level: 1 });

// The side with more calories: 0 for the first food, 1 for the second.
async function best(page) {
  const [a, b] = await page.locator('.half .name').allTextContents();
  return KCAL[a] > KCAL[b] ? 0 : 1;
}

async function answer(page, right) {
  const side = await best(page);
  await page.locator('.half').nth(right ? side : 1 - side).click();
  await expect(title(page)).toHaveText(right ? 'Right!' : 'Not this one.');
}

const next = (page) => page.locator('[data-do=next]:visible').click();

// Fails a test on any script error or missing file on this site.
test.beforeEach(async ({ page, baseURL }) => {
  page.on('pageerror', (error) => { throw error; });
  page.on('response', (r) => {
    if (r.url().startsWith(baseURL) && r.status() >= 400) throw new Error(`${r.status()} ${r.url()}`);
  });
  await page.goto('/');
});

test('finishing level 1 opens level 2 and is remembered', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Level 2, Locked' })).toBeDisabled();
  await page.getByRole('button', { name: 'Play level 1' }).click();
  for (let round = 0; round < 10; round++) {
    await answer(page, round !== 4);
    await next(page);
  }
  await expect(title(page)).toHaveText('Level 1 complete');
  await expect(page.getByText('9 of 10 right, with a longest streak of 5.')).toBeVisible();

  await page.reload();
  await expect(page.getByRole('button', { name: 'Level 1, 9 of 10' })).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Level 2, Play' })).toBeEnabled();
  await expect(page.getByText('Best streak 5')).toBeVisible();
});

test('three misses end the level', async ({ page }) => {
  await page.getByRole('button', { name: 'Play level 1' }).click();
  for (const left of [2, 1, 0]) {
    await answer(page, false);
    await expect(page.getByRole('img', { name: `${left} of 3 lives left` })).toBeVisible();
    await next(page);
  }
  await expect(title(page)).toHaveText('Out of lives');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('img', { name: '3 of 3 lives left' })).toBeVisible();
});

test('endless mode ends at the first miss', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('which-has-more-calories', '{"unlocked":5,"endless":true}'));
  await page.reload();
  await page.getByRole('button', { name: 'Play endless' }).click();
  for (let i = 0; i < 3; i++) { await answer(page, true); await next(page); }
  await answer(page, false);
  await next(page);
  await expect(title(page)).toHaveText('Streak of 3');
});

test('the arrow keys and Enter play a round', async ({ page }) => {
  await page.getByRole('button', { name: 'Play level 1' }).click();
  await page.keyboard.press((await best(page)) ? 'ArrowRight' : 'ArrowLeft');
  await expect(title(page)).toHaveText('Right!');
  await page.keyboard.press('Enter');
  await expect(title(page)).toHaveText('Which has more calories?');
  await expect(page.getByText('Streak 1')).toBeVisible();
});

test('a round fits on the screen without scrolling', async ({ page }) => {
  await page.getByRole('button', { name: 'Play level 1' }).click();
  const fits = () => page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollHeight <= innerHeight && root.scrollWidth <= innerWidth;
  });
  for (let round = 0; round < 5; round++) {
    expect(await fits()).toBe(true);
    await answer(page, true);
    expect(await fits()).toBe(true);
    await next(page);
  }
});

test('muting is remembered', async ({ page }) => {
  const mute = page.getByRole('button', { name: 'Mute sound' });
  await expect(mute).toHaveAttribute('aria-pressed', 'false');
  await mute.click();
  await page.reload();
  await expect(mute).toHaveAttribute('aria-pressed', 'true');
});

test('the list of numbers shows every food with a working picture', async ({ page }) => {
  await page.getByRole('button', { name: 'About the numbers' }).click();
  const items = page.getByRole('dialog').getByRole('listitem');
  await expect(items).toHaveCount(FOODS.length);
  const broken = await items.locator('img').evaluateAll(async (images) => {
    const results = await Promise.allSettled(images.map((image) => image.decode()));
    return images.filter((_, i) => results[i].status === 'rejected').map((image) => image.src);
  });
  expect(broken).toEqual([]);
});
