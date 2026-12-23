import { FOODS } from './foods.js';
import { LEVELS, LIVES, ROUNDS, Run, gap } from './game.js';
import { load, save } from './store.js';
import { play } from './sound.js';

const app = document.getElementById('app');
const live = document.getElementById('live');
const info = document.getElementById('info');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const data = load();
let run = null;
let screen = 'start';

const icon = (d, size = 24, fill = 'none') =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const CHECK = '<path d="M4.500 12.500l5 5L19.500 7"/>';
const CROSS = '<path d="M6 6l12 12M18 6L6 18"/>';
const LEFT = '<path d="M19 12H5M11 6l-6 6 6 6"/>';
const RIGHT = '<path d="M5 12h14M13 6l6 6-6 6"/>';
const HEART = '<path d="M12 20.500C5 15.500 2.500 12 2.500 8.400A4.900 4.900 0 0 1 12 6.700A4.900 4.900 0 0 1 21.500 8.400C21.500 12 19 15.500 12 20.500Z"/>';
const SOUND = '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500Z"/>';

const picture = (id, cls = '') => `<img class="${cls}" src="food/${id}.svg" alt="" draggable="false">`;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

const soundButton = () => `<button class="round-button" data-do="mute" aria-pressed="${data.muted}" aria-label="Mute sound">
  ${icon(SOUND + (data.muted ? '<path d="M16 9.500l5 5M21 9.500l-5 5"/>' : '<path d="M15.500 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/>'))}</button>`;

const pips = (results, current) => `<div class="pips" role="img" aria-label="${results.filter(Boolean).length} right out of ${results.length} played">
  ${Array.from({ length: ROUNDS }, (_, i) => {
    if (i < results.length) return `<i class="${results[i] ? 'hit' : 'miss'}">${icon(results[i] ? CHECK : CROSS, 14)}</i>`;
    return `<i class="${current && i === results.length ? 'now' : ''}"></i>`;
  }).join('')}</div>`;

const hearts = () => `<div class="hearts" role="img" aria-label="${run.lives} of ${LIVES} lives left">
  ${Array.from({ length: LIVES }, (_, i) => icon(HEART, 24, i < run.lives ? 'var(--tomato)' : 'none')).join('')}</div>`;

const ingredients = (food) => {
  if (food.ingredients.length) {
    return `<span class="made">${food.ingredients.map((i) => `<span>${i.name} <b>${i.grams} g</b></span>`).join(' ')}</span>`;
  }
  return food.note ? `<span class="made">${food.note}</span>` : '';
};

/* Screens */

function startScreen() {
  const next = data.unlocked;
  const label = (i) => (data.scores[i] ? `${data.scores[i]} of ${ROUNDS}` : i <= next ? 'Play' : 'Locked');
  const bars = [18, 42, 66, 84, 95];
  return `<section class="poster start">
    <header><span>Best streak ${data.best}</span>${soundButton()}</header>
    <div class="words">
      <h1 tabindex="-1">Which has more calories?</h1>
      <div class="levels">${LEVELS.map((_, n) => {
        const i = n + 1;
        const state = data.scores[i] ? 'done' : i <= next ? 'open' : 'locked';
        return `<button class="${state}" data-do="level" data-level="${i}" ${state === 'locked' ? 'disabled' : ''} aria-label="Level ${i}, ${label(i)}">
          <strong>${i}</strong><span class="bars"><i></i><i style="width:${bars[n]}%"></i></span><span>${label(i)}</span></button>`;
      }).join('')}</div>
      <p>${data.endless ? 'Endless mode is open. One miss ends it.' : 'The two bars get closer at every level. Finish all five to open endless mode.'}</p>
      <div class="actions">
        <button class="big" data-do="${data.endless ? 'endless' : 'level'}" data-level="${next}">${data.endless ? 'Play endless' : `Play level ${next}`}</button>
        <button class="link" data-do="info">About the numbers</button>
      </div>
    </div>
    <div class="art" aria-hidden="true">${picture('pizza')}${picture('avocado')}${picture('donut')}</div>
  </section>`;
}

function half(food, index, color) {
  return `<button class="half ${color}" data-do="pick" data-index="${index}">
    <span class="plate">${picture(food.id)}</span>
    <span class="text">
      <span class="mark" hidden></span>
      <span class="kcal" hidden><strong>${food.kcal}</strong> calories</span>
      <span class="name">${food.name}</span>
      <span class="amount"><strong>${food.grams} g</strong> ${food.portion}</span>
      ${ingredients(food)}
    </span>
    <span class="key" aria-hidden="true">${icon(index ? RIGHT : LEFT, 22)}</span>
  </button>`;
}

function roundScreen() {
  const [a, b] = run.pair;
  const second = b.colors.find((c) => c !== a.colors[0]);
  return `<section class="play">
    <header class="top">
      <button class="round-button" data-do="home" aria-label="Back to all levels">${icon('<path d="M15 5l-7 7 7 7"/>')}</button>
      <strong class="level">${run.endless ? 'Endless' : `Level ${run.level}`}</strong>
      <div class="pips-slot">${run.endless ? '' : pips(run.results, true)}</div>
      <span class="streak">Streak ${run.streak}</span>
      <div class="hearts-slot">${run.endless ? '' : hearts()}</div>
      ${soundButton()}
    </header>
    <div class="ask"><h1 tabindex="-1">Which has more calories?</h1></div>
    <div class="halves">${half(a, 0, a.colors[0])}${half(b, 1, second)}<span class="or" aria-hidden="true">or</span></div>
    <div class="foot"></div>
  </section>`;
}

const TREATS = [['cucumber', 'donut'], ['strawberries', 'croissant'], ['banana', 'icecream'], ['tomato', 'cookie'], ['burger', 'grapes']];

function levelScreen() {
  const { level } = run;
  const last = level === LEVELS.length;
  const next = LEVELS[level];
  const line = last ? 'That was the last level. Endless mode is now open, and one miss ends it.'
    : `In level ${level + 1} the foods are only ${next.min} to ${next.max} calories apart.`;
  return `<section class="poster yellow">
    <div class="words">
      <h1 tabindex="-1">Level ${level} complete</h1>
      <p>${run.right} of ${ROUNDS} right, with a longest streak of ${run.longest}. ${line}</p>
      ${pips(run.results)}
      <div class="actions">
        <button class="big" data-do="${last ? 'endless' : 'level'}" data-level="${level + 1}">${last ? 'Play endless' : `Play level ${level + 1}`}</button>
        <button class="link" data-do="home">All levels</button>
      </div>
    </div>
    <div class="art two" aria-hidden="true">${TREATS[level - 1].map((id) => picture(id)).join('')}</div>
  </section>`;
}

function overScreen() {
  const pair = [...run.pair].sort((a, b) => b.kcal - a.kcal);
  const title = run.endless ? `Streak of ${run.longest}` : 'Out of lives';
  const line = run.endless
    ? (run.newBest ? `New best${run.oldBest ? `, up from ${run.oldBest}` : ''}. It ended here:` : `Your best is ${data.best}. It ended here:`)
    : `You got ${run.right} of ${run.results.length} right. The last one was:`;
  return `<section class="poster pink">
    <div class="words">
      <h1 tabindex="-1">${title}</h1>
      <p>${line}</p>
      <div class="duel">${pair.map((f) => `<div><span>${f.name}<br>${f.grams} g</span><span class="track"><b style="width:${Math.max(18, (f.kcal / pair[0].kcal) * 100)}%">${f.kcal}</b></span></div>`).join('')}</div>
      <div class="actions">
        <button class="big" data-do="${run.endless ? 'endless' : 'level'}" data-level="${run.level}">${run.endless ? 'Play again' : 'Try again'}</button>
        <button class="link" data-do="home">All levels</button>
      </div>
    </div>
    <div class="art two" aria-hidden="true">${pair.map((f) => picture(f.id)).join('')}</div>
  </section>`;
}

function show(name) {
  const first = !app.firstChild;
  screen = name;
  app.innerHTML = { start: startScreen, round: roundScreen, level: levelScreen, over: overScreen }[name]();
  if (!first) app.querySelector('h1').focus({ preventScroll: true });
  scrollTo(0, 0);
}

/* Moves */

function begin(options) {
  run = new Run(FOODS, options);
  show('round');
}

function countUp(el, to) {
  if (calm.matches) return;
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / 600);
    el.textContent = Math.round(to * (1 - (1 - t) ** 3));
    if (t < 1) requestAnimationFrame(step);
  };
  step(start);
}

function pick(index) {
  if (screen !== 'round') return;
  const correct = run.answer(index);
  if (correct === null) return;
  play(correct ? 'right' : 'wrong', data.muted);

  const more = run.pair[0].kcal > run.pair[1].kcal ? 0 : 1;
  const message = `${run.pair[more].name}: ${plural(gap(...run.pair), 'calorie')} more.`;
  const total = run.pair[0].kcal + run.pair[1].kcal;
  app.querySelector('.play').classList.add('answered', correct ? 'right' : 'wrong');
  app.querySelectorAll('.half').forEach((el, i) => {
    // The line slides so that each side is as big as its share of the calories, within limits that keep the text readable.
    el.style.flexGrow = Math.min(0.58, Math.max(0.42, run.pair[i].kcal / total)) * 100;
    el.disabled = true;
    const kcal = el.querySelector('.kcal');
    kcal.hidden = false;
    countUp(kcal.firstChild, run.pair[i].kcal);
    if (i === index) {
      const mark = el.querySelector('.mark');
      mark.hidden = false;
      mark.innerHTML = `${icon(correct ? CHECK : CROSS, 18)}Your pick`;
    }
  });
  if (!run.endless) {
    app.querySelector('.pips-slot').innerHTML = pips(run.results);
    app.querySelector('.hearts-slot').innerHTML = hearts();
  }
  app.querySelector('.streak').textContent = `Streak ${run.streak}`;
  const next = `<button class="big" data-do="next">${run.over ? 'See result' : 'Next round'}</button>`;
  app.querySelector('.ask').innerHTML = `<div><h1>${correct ? 'Right!' : 'Not this one.'}</h1><p>${message}</p></div>${next}`;
  app.querySelector('.foot').innerHTML = next;
  live.textContent = `${correct ? 'Right' : 'Not this one'}. ${run.pair.map((f) => `${f.name}, ${f.kcal} calories`).join('. ')}.`;
  [...app.querySelectorAll('[data-do=next]')].find((el) => el.offsetParent)?.focus({ preventScroll: true });

  run.oldBest ??= data.best;
  if (run.longest > data.best) { data.best = run.longest; run.newBest = true; }
  if (run.over && !run.failed) {
    data.scores = { ...data.scores, [run.level]: Math.max(run.right, data.scores[run.level] ?? 0) };
    data.unlocked = Math.min(LEVELS.length, Math.max(data.unlocked, run.level + 1));
    data.endless ||= run.level === LEVELS.length;
  }
  save(data);
}

function next() {
  if (screen !== 'round') return;
  if (run.next()) { show('round'); return; }
  if (!run.over) return;
  play(run.failed ? 'over' : 'level', data.muted);
  show(run.failed ? 'over' : 'level');
}

function showInfo() {
  const list = [...FOODS].sort((a, b) => a.name.localeCompare(b.name));
  info.innerHTML = `<form method="dialog"><h2 id="info-title">About the numbers</h2><button class="round-button" aria-label="Close">${icon(CROSS)}</button></form>
    <p>Calories come from the US Department of Agriculture food database (Standard Reference, release 28). Each weight is the part you eat, so skins, stones and shells are left out.</p>
    <p>A mixed food uses one fixed recipe made for this game. Its weight and calories are the sums of its ingredients as eaten, after cooking. Your own burger or donut may differ.</p>
    <ul>${list.map((f) => `<li>${picture(f.id)}<div><b>${f.name}</b> <span>${f.portion}, ${f.grams}&nbsp;g</span>${ingredients(f)}</div><strong>${f.kcal}</strong></li>`).join('')}</ul>`;
  info.showModal();
  info.scrollTop = 0;
}

const actions = {
  home: () => show('start'),
  level: (el) => begin({ level: Number(el.dataset.level) }),
  endless: () => begin({ endless: true }),
  pick: (el) => pick(Number(el.dataset.index)),
  next,
  info: showInfo,
  mute: (el) => {
    data.muted = !data.muted;
    save(data);
    el.outerHTML = soundButton();
    app.querySelector('[data-do=mute]').focus();
    play('right', data.muted);
  },
};

app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-do]');
  if (el && !el.disabled) actions[el.dataset.do](el);
});
info.addEventListener('click', (e) => { if (e.target === info) info.close(); });

addEventListener('keydown', (e) => {
  if (screen !== 'round' || info.open || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
  const side = { ArrowLeft: 0, ArrowUp: 0, ArrowRight: 1, ArrowDown: 1 }[e.key];
  if (side === undefined) return;
  e.preventDefault();
  if (run.picked === null) pick(side);
  else if (e.key === 'ArrowRight') next();
});

FOODS.forEach((f) => { new Image().src = `food/${f.id}.svg`; });
show('start');
