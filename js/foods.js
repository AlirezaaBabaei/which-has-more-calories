// Calories per 100 g, with the USDA Standard Reference (release 28) number of each entry.
export const INGREDIENTS = {
  flour: ['Flour', 364, '20081'],
  sugar: ['Sugar', 387, '19335'],
  oil: ['Oil', 884, '04044'],
  oliveOil: ['Olive oil', 884, '04053'],
  butter: ['Butter', 717, '01001'],
  milk: ['Milk', 61, '01077'],
  cream: ['Cream', 340, '01053'],
  rawEgg: ['Egg', 143, '01123'],
  cookedEgg: ['Egg', 155, '01129'],
  yeast: ['Yeast', 325, '18375'],
  salt: ['Salt', 0, '02047'],
  water: ['Water', 0, '14429'],
  mozzarella: ['Mozzarella', 304, '01271'],
  cheddar: ['Cheddar', 404, '01009'],
  parmesan: ['Parmesan', 420, '01032'],
  creamCheese: ['Cream cheese', 350, '01017'],
  tomatoSauce: ['Tomato sauce', 24, '11549'],
  tomato: ['Tomato', 18, '11529'],
  lettuce: ['Lettuce', 14, '11252'],
  mustard: ['Mustard', 60, '02046'],
  syrup: ['Maple syrup', 260, '19353'],
  chocolate: ['Chocolate', 480, '19080'],
  bun: ['Bun', 279, '18350'],
  beef: ['Beef', 270, '23573'],
  sausage: ['Beef sausage', 322, '07945'],
  tortilla: ['Corn tortilla', 218, '18363'],
  pasta: ['Pasta', 158, '20121'],
  rice: ['Rice', 130, '20345'],
  salmon: ['Salmon', 208, '15236'],
};

// A single food: calories per 100 g times its weight.
const single = (id, name, portion, grams, per100, usda, colors, note = '') => ({
  id, name, portion, grams, note, colors, usda,
  kcal: Math.round((per100 * grams) / 100),
  ingredients: [],
});

// A mixed food: one fixed recipe, weighed as eaten. Weight and calories are the sums of its parts.
const mixed = (id, name, portion, recipe, colors) => {
  const ingredients = Object.entries(recipe).map(([key, grams]) => ({ key, name: INGREDIENTS[key][0], grams }));
  return {
    id, name, portion, colors, ingredients, note: '',
    grams: ingredients.reduce((sum, i) => sum + i.grams, 0),
    kcal: Math.round(ingredients.reduce((sum, i) => sum + (INGREDIENTS[i.key][1] * i.grams) / 100, 0)),
  };
};

export const FOODS = [
  single('avocado', 'Avocado', '1 whole', 201, 160, '09037', ['yellow', 'pink']),
  single('apple', 'Apple', '1 medium', 182, 52, '09003', ['yellow', 'mint']),
  single('banana', 'Banana', '1 medium', 118, 89, '09040', ['blue', 'pink']),
  single('orange', 'Orange', '1 medium', 131, 47, '09200', ['blue', 'mint']),
  single('pear', 'Pear', '1 medium', 178, 57, '09252', ['pink', 'lilac']),
  single('lemon', 'Lemon', '1 small', 58, 29, '09150', ['pink', 'blue']),
  single('kiwi', 'Kiwi', '1 fruit', 69, 61, '09148', ['yellow', 'pink']),
  single('grapes', 'Grapes', '20 grapes', 98, 69, '09132', ['mint', 'yellow']),
  single('strawberries', 'Strawberries', '8 medium', 96, 32, '09316', ['mint', 'blue']),
  single('watermelon', 'Watermelon', '1 wedge', 286, 30, '09326', ['yellow', 'blue']),
  single('tomato', 'Tomato', '1 medium', 123, 18, '11529', ['yellow', 'blue']),
  single('cucumber', 'Cucumber', '1 whole', 301, 15, '11205', ['pink', 'lilac']),
  single('carrot', 'Carrot', '1 medium', 61, 41, '11124', ['mint', 'lilac']),
  single('corn', 'Corn on the cob', '1 medium ear', 103, 96, '11168', ['blue', 'pink'], 'Boiled, kernels only'),
  single('potato', 'Baked potato', '1 large', 299, 93, '11674', ['mint', 'pink']),
  single('rice', 'White rice', '1 bowl, cooked', 158, 130, '20345', ['yellow', 'pink']),
  single('popcorn', 'Popcorn', '1 small tub', 24, 387, '19034', ['blue', 'lilac'], 'Plain, no butter'),
  single('almonds', 'Almonds', '23 almonds', 28, 579, '12061', ['lilac', 'blue']),
  single('boiled-egg', 'Boiled egg', '1 large', 50, 155, '01129', ['lilac', 'blue']),
  single('cheddar', 'Cheddar', '1 small wedge', 28, 404, '01009', ['mint', 'lilac']),
  single('milk', 'Whole milk', '1 glass', 244, 61, '01077', ['blue', 'pink']),
  single('salmon', 'Baked salmon', '1 fillet', 178, 206, '15237', ['blue', 'mint']),

  mixed('donut', 'Glazed donut', '1 medium', { flour: 28, sugar: 15, oil: 11, milk: 6, rawEgg: 3, yeast: 1 }, ['pink', 'blue']),
  mixed('pizza', 'Cheese pizza', '1 slice', { flour: 44, mozzarella: 31, tomatoSauce: 14, water: 14, oil: 3, salt: 1 }, ['blue', 'mint']),
  mixed('egg', 'Fried egg', '1 large', { cookedEgg: 44, oil: 2 }, ['blue', 'pink']),
  mixed('croissant', 'Croissant', '1 medium', { flour: 28, butter: 15, milk: 9, sugar: 3, rawEgg: 1, yeast: 1 }, ['lilac', 'mint']),
  mixed('bagel', 'Cream cheese bagel', '1 bagel', { flour: 68, water: 32, creamCheese: 30, sugar: 3, yeast: 1, salt: 1 }, ['mint', 'blue']),
  mixed('cookie', 'Chocolate chip cookie', '1 large', { flour: 14, sugar: 9, butter: 8, chocolate: 8, rawEgg: 1 }, ['blue', 'lilac']),
  mixed('pancakes', 'Pancakes', '3 with syrup', { milk: 52, flour: 36, syrup: 20, rawEgg: 16, oil: 7, sugar: 3 }, ['pink', 'mint']),
  mixed('icecream', 'Vanilla ice cream', '2 scoops', { milk: 62, cream: 40, sugar: 24, rawEgg: 6 }, ['blue', 'yellow']),
  mixed('burger', 'Cheeseburger', '1 burger', { beef: 85, bun: 52, tomato: 25, cheddar: 20, lettuce: 10 }, ['blue', 'pink']),
  mixed('hotdog', 'Hot dog', '1 with mustard', { sausage: 45, bun: 44, mustard: 5 }, ['mint', 'blue']),
  mixed('taco', 'Beef taco', '1 taco', { beef: 50, tortilla: 26, tomato: 15, cheddar: 14, lettuce: 10 }, ['lilac', 'pink']),
  mixed('spaghetti', 'Spaghetti', '1 bowl', { pasta: 180, tomatoSauce: 120, parmesan: 10, oliveOil: 8 }, ['mint', 'lilac']),
  mixed('nigiri', 'Salmon nigiri', '6 pieces', { rice: 120, salmon: 90 }, ['yellow', 'mint']),
  mixed('cola', 'Cola', '1 can', { water: 331, sugar: 39 }, ['yellow', 'mint']),
];
