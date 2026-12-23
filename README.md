# Which has more calories?

A "higher or lower" guessing game about food. Two foods, one question. Five levels of ten rounds, three lives per level, then an endless mode that stops at the first miss.

**Play it: https://alirezaababaei.github.io/which-has-more-calories/**

Plain HTML, CSS and JavaScript. No build step, no dependencies, no account. Progress is saved in the browser.

## Run it

    npm start     # needs Python 3, serves the game at http://localhost:8000
    npm test      # needs Node 20 or newer

Any static host works: upload the folder as it is.

## Where things are

- `js/foods.js`: the 100 foods, their weights, recipes and calories
- `js/game.js`: levels, pairs, lives and streaks, with no screen code
- `js/main.js`: the screens and controls
- `js/store.js`, `js/sound.js`: saved progress and sounds
- `food/`: one drawing per food

## The numbers

Calories per 100 g come from the USDA National Nutrient Database for Standard Reference, release 28. Weights are of the part you eat. A mixed food uses one fixed recipe written for this game, and its weight and calories are the sums of its ingredients. The tests check those sums.

To add a food, add it to `js/foods.js` and put a 400 by 400 drawing with the same id in `food/`.
