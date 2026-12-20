/* ==========================================================================
   NutriThali Pro — Complete 30-Day Pure Veg Meal Data (Breakfast to Dinner),
   40+ Indian Food Database, Night-Gym Plan & Habits
   ========================================================================== */

window.NUTRI_DATA = (() => {
  const WEEK_TITLES = {
    1: 'Week 1 • Indian Homemade Pure Veg',
    2: 'Week 2 • High-Protein Vegetarian',
    3: 'Week 3 • Weight-Loss Indian Menu',
    4: 'Week 4 • Sustainable Fat-Loss Menu'
  };

  const MEAL_SLOTS = [
    { key: 'breakfast', label: 'Breakfast', time: '9:00 AM', short: 'Breakfast', icon: '🌅' },
    { key: 'lunch',     label: 'Lunch',     time: '3:00 PM', short: 'Lunch',     icon: '🍛' },
    { key: 'snack',     label: 'Snacks',    time: '6:00 PM', short: 'Snacks',    icon: '🍏' },
    { key: 'pre',       label: 'Pre-Workout', time: '8:30 PM', short: 'Pre-Gym', icon: '⚡' },
    { key: 'dinner',    label: 'Dinner',    time: '10:00 PM', short: 'Dinner',   icon: '🌙' }
  ];

  // Every day includes Breakfast, Lunch, Snacks, Pre-Workout & Dinner balanced around ~2,000 kcal, ~120g protein, ~38g fibre
  const BASE_WEEK_PLANS = {
    1: [
      {
        dayName: 'Mon',
        breakfast: { name: '2 Moong Dal Chilla + Mint Chutney + Curd (100g)', kcal: 330, pro: 21, carb: 38, fib: 8 },
        lunch:     { name: '2 Roti, Dal (1.5 cups), Sabzi, Curd (150g)',     kcal: 560, pro: 31, carb: 68, fib: 12 },
        snack:     { name: 'Apple + Roasted Chana (40g)',                    kcal: 245, pro: 9,  carb: 40, fib: 9 },
        pre:       { name: 'Banana + Milk (250ml)',                          kcal: 255, pro: 9,  carb: 39, fib: 3 },
        dinner:    { name: 'Paneer Bhurji (150g) + 1 Roti + Kachumber Salad',kcal: 610, pro: 38, carb: 32, fib: 8 }
      },
      {
        dayName: 'Tue',
        breakfast: { name: 'Besan Paneer Chilla (2 pcs) + Green Chutney',    kcal: 340, pro: 22, carb: 32, fib: 7 },
        lunch:     { name: 'Rajma Rice + Curd (150g)',                       kcal: 570, pro: 28, carb: 76, fib: 13 },
        snack:     { name: 'Mixed Moong Sprouts Chaat (1.5 cups)',           kcal: 210, pro: 15, carb: 31, fib: 10 },
        pre:       { name: 'Banana + 1 Scoop Whey (in water)',               kcal: 225, pro: 24, carb: 30, fib: 3 },
        dinner:    { name: 'Soya Chunks Curry (50g dry) + 2 Roti + Salad',   kcal: 640, pro: 36, carb: 56, fib: 11 }
      },
      {
        dayName: 'Wed',
        breakfast: { name: 'Protein Oats Bowl (40g Oats + Milk + Chia)',     kcal: 330, pro: 16, carb: 46, fib: 8 },
        lunch:     { name: '2 Roti + Chole + Cucumber Onion Salad',          kcal: 560, pro: 24, carb: 74, fib: 14 },
        snack:     { name: 'Guava + Hung Curd (200g)',                       kcal: 265, pro: 20, carb: 26, fib: 8 },
        pre:       { name: 'Milk (250ml) + 1 Scoop Whey (opt)',              kcal: 260, pro: 30, carb: 15, fib: 1 },
        dinner:    { name: 'Dal (1.5 cups) + Grilled Paneer Salad (150g)',   kcal: 610, pro: 38, carb: 36, fib: 11 }
      },
      {
        dayName: 'Thu',
        breakfast: { name: 'Sprouts Vegetable Poha + Curd (100g)',           kcal: 320, pro: 15, carb: 48, fib: 8 },
        lunch:     { name: 'Vegetable Khichdi + Curd (200g)',                kcal: 560, pro: 28, carb: 72, fib: 11 },
        snack:     { name: 'Roasted Chana (50g) + Carrot Cucumber Sticks',   kcal: 230, pro: 11, carb: 34, fib: 10 },
        pre:       { name: 'Banana + Whey Shake (Water)',                    kcal: 225, pro: 24, carb: 30, fib: 3 },
        dinner:    { name: 'Tofu Bhurji (180g) + 2 Roti + Green Salad',      kcal: 645, pro: 40, carb: 48, fib: 11 }
      },
      {
        dayName: 'Fri',
        breakfast: { name: '2 Idli + Sambar + Hung Curd Dip (100g)',         kcal: 330, pro: 17, carb: 48, fib: 7 },
        lunch:     { name: 'Dal Rice + Seasonal Sabzi + Salad',              kcal: 550, pro: 22, carb: 78, fib: 12 },
        snack:     { name: 'Seasonal Fruit + Greek Yogurt (200g)',           kcal: 270, pro: 20, carb: 30, fib: 6 },
        pre:       { name: 'Milk (250ml) + Whey Scoop',                      kcal: 265, pro: 30, carb: 15, fib: 1 },
        dinner:    { name: 'Soya Pulao (50g dry soya) + Cucumber Raita',     kcal: 610, pro: 36, carb: 58, fib: 12 }
      },
      {
        dayName: 'Sat',
        breakfast: { name: 'Paneer Stuffed Multigrain Toast (2) + Tea',      kcal: 350, pro: 22, carb: 34, fib: 7 },
        lunch:     { name: 'Paneer Rice Bowl (120g Paneer) + Veggies',       kcal: 590, pro: 30, carb: 66, fib: 9 },
        snack:     { name: 'Sprouts Chaat Bowl (1.5 cups)',                  kcal: 215, pro: 15, carb: 32, fib: 10 },
        pre:       { name: 'Banana + Milk (250ml)',                          kcal: 255, pro: 9,  carb: 39, fib: 3 },
        dinner:    { name: 'Dal (1.5 cups) + 2 Roti + Tofu Cubes + Salad',   kcal: 615, pro: 38, carb: 58, fib: 13 }
      },
      {
        dayName: 'Sun',
        breakfast: { name: 'Vegetable Dalia + Roasted Peanuts + Curd',       kcal: 340, pro: 16, carb: 48, fib: 9 },
        lunch:     { name: 'Veg Pulao + Thick Raita (200g)',                 kcal: 560, pro: 24, carb: 72, fib: 10 },
        snack:     { name: 'Apple + Roasted Chana (40g)',                    kcal: 245, pro: 9,  carb: 40, fib: 9 },
        pre:       { name: 'Milk (250ml) + Whey Scoop',                      kcal: 265, pro: 30, carb: 15, fib: 1 },
        dinner:    { name: 'Paneer Curry (150g) + 2 Roti + Kachumber Salad', kcal: 635, pro: 38, carb: 46, fib: 10 }
      }
    ],
    2: [
      {
        dayName: 'Mon',
        breakfast: { name: 'Soya Granules Upma + Mint Chutney',              kcal: 330, pro: 24, carb: 38, fib: 9 },
        lunch:     { name: 'Paneer Roti Roll (120g) + Curd (150g)',          kcal: 580, pro: 34, carb: 54, fib: 9 },
        snack:     { name: 'Greek Yogurt (200g) + Roasted Flaxseeds',        kcal: 230, pro: 21, carb: 13, fib: 5 },
        pre:       { name: 'Banana + Black Coffee',                          kcal: 110, pro: 2,  carb: 27, fib: 3 },
        dinner:    { name: 'Soya Curry (50g dry) + Brown Rice + Salad',      kcal: 660, pro: 38, carb: 68, fib: 13 }
      },
      {
        dayName: 'Tue',
        breakfast: { name: '2 High-Protein Moong Chilla + Paneer Filling',   kcal: 350, pro: 25, carb: 32, fib: 7 },
        lunch:     { name: 'Dal (1.5 cups) + Brown Rice + Big Salad',        kcal: 560, pro: 22, carb: 76, fib: 14 },
        snack:     { name: 'Roasted Chana (50g) + Guava',                    kcal: 250, pro: 12, carb: 40, fib: 11 },
        pre:       { name: 'Milk (250ml) + Whey Scoop',                      kcal: 265, pro: 30, carb: 15, fib: 1 },
        dinner:    { name: 'Tofu Bhurji (180g) + 2 Roti + Cucumber Salad',   kcal: 620, pro: 38, carb: 46, fib: 10 }
      },
      {
        dayName: 'Wed',
        breakfast: { name: 'Greek Yogurt Parfait (150g) + Oats + Apple',     kcal: 330, pro: 20, carb: 42, fib: 7 },
        lunch:     { name: 'Chole + 2 Roti + Onion Tomato Salad',            kcal: 560, pro: 24, carb: 74, fib: 14 },
        snack:     { name: 'Fruit + Hung Curd (150g)',                       kcal: 240, pro: 16, carb: 28, fib: 6 },
        pre:       { name: 'Banana + Whey Shake',                            kcal: 225, pro: 24, carb: 30, fib: 3 },
        dinner:    { name: 'Paneer Tikka (180g) + Grilled Veggies Salad',    kcal: 640, pro: 40, carb: 26, fib: 12 }
      },
      {
        dayName: 'Thu',
        breakfast: { name: 'Besan Vegetable Chilla (2) + Curd (100g)',       kcal: 325, pro: 18, carb: 38, fib: 8 },
        lunch:     { name: 'Soya Pulao (50g) + Curd Raita (150g)',           kcal: 590, pro: 36, carb: 64, fib: 12 },
        snack:     { name: 'Sprouts Salad Bowl (1.5 cups)',                  kcal: 210, pro: 15, carb: 31, fib: 10 },
        pre:       { name: 'Milk (250ml)',                                   kcal: 150, pro: 8,  carb: 12, fib: 0 },
        dinner:    { name: 'Dal (1.5 cups) + 2 Roti + Stir-Fried Tofu',      kcal: 660, pro: 40, carb: 60, fib: 13 }
      },
      {
        dayName: 'Fri',
        breakfast: { name: 'Ragi Dosa (2) + Sambar + Paneer Dip',            kcal: 340, pro: 19, carb: 44, fib: 8 },
        lunch:     { name: 'Paneer Rice Bowl (120g) + Stir-Fry Veggies',     kcal: 590, pro: 30, carb: 64, fib: 10 },
        snack:     { name: 'Spiced Buttermilk + Roasted Chana (45g)',        kcal: 235, pro: 12, carb: 33, fib: 9 },
        pre:       { name: 'Banana + Whey Scoop',                            kcal: 225, pro: 24, carb: 30, fib: 3 },
        dinner:    { name: 'Tofu Curry (180g) + 2 Roti + Salad',             kcal: 635, pro: 38, carb: 48, fib: 11 }
      },
      {
        dayName: 'Sat',
        breakfast: { name: 'Tofu Scramble Toast (2 Multigrain Slices)',      kcal: 340, pro: 23, carb: 34, fib: 7 },
        lunch:     { name: 'Rajma + Steamed Rice + Cucumber Salad',          kcal: 570, pro: 22, carb: 80, fib: 14 },
        snack:     { name: 'Greek Yogurt (200g)',                            kcal: 195, pro: 19, carb: 10, fib: 2 },
        pre:       { name: 'Milk (250ml) + Whey Scoop',                      kcal: 265, pro: 30, carb: 15, fib: 1 },
        dinner:    { name: 'Soya Bhurji (50g) + 2 Roti + Green Salad',       kcal: 635, pro: 36, carb: 52, fib: 13 }
      },
      {
        dayName: 'Sun',
        breakfast: { name: 'Moong Sprouts Uttapam (2) + Mint Chutney',       kcal: 330, pro: 18, carb: 46, fib: 9 },
        lunch:     { name: 'Moong Dal Khichdi + Curd (150g)',                kcal: 560, pro: 28, carb: 70, fib: 12 },
        snack:     { name: 'Fruit + Mixed Nuts (20g)',                       kcal: 250, pro: 6,  carb: 27, fib: 7 },
        pre:       { name: 'Banana + Whey Shake',                            kcal: 225, pro: 24, carb: 30, fib: 3 },
        dinner:    { name: 'Paneer Bhurji (150g) + 2 Roti + Salad',          kcal: 650, pro: 38, carb: 44, fib: 10 }
      }
    ],
    3: [
      {
        dayName: 'Mon',
        breakfast: { name: 'Oats Besan Chilla (2) + Hung Curd (100g)',       kcal: 325, pro: 20, carb: 38, fib: 8 },
        lunch:     { name: '2 Roti + Dal (1.5 cups) + Big Kachumber Salad',  kcal: 540, pro: 24, carb: 72, fib: 15 },
        snack:     { name: 'Hung Curd (180g) + Apple',                       kcal: 250, pro: 18, carb: 28, fib: 6 },
        pre:       { name: 'Banana + Whey Scoop',                            kcal: 225, pro: 24, carb: 30, fib: 3 },
        dinner:    { name: 'Grilled Tofu (180g) + Stir-Fry Broccoli & Bell Peppers', kcal: 590, pro: 36, carb: 30, fib: 13 }
      },
      {
        dayName: 'Tue',
        breakfast: { name: 'Paneer & Spinach Sandwich (Multigrain)',         kcal: 345, pro: 23, carb: 34, fib: 7 },
        lunch:     { name: 'Veg Millet Khichdi + Curd (150g)',               kcal: 550, pro: 26, carb: 70, fib: 13 },
        snack:     { name: 'Roasted Chana (50g) + Cucumber Slices',          kcal: 220, pro: 11, carb: 33, fib: 10 },
        pre:       { name: 'Milk (250ml) + Whey Scoop',                      kcal: 265, pro: 30, carb: 15, fib: 1 },
        dinner:    { name: 'Paneer Bhurji (150g) + 1 Roti + Veggie Salad',   kcal: 615, pro: 38, carb: 34, fib: 9 }
      },
      {
        dayName: 'Wed',
        breakfast: { name: 'Moong Dal Chilla (2) + Green Chutney',           kcal: 310, pro: 19, carb: 36, fib: 8 },
        lunch:     { name: 'Rajma Rice + Kachumber Salad',                   kcal: 560, pro: 22, carb: 78, fib: 15 },
        snack:     { name: 'Sprouts Chaat Bowl (1.5 cups)',                  kcal: 215, pro: 15, carb: 32, fib: 10 },
        pre:       { name: 'Banana + Whey Shake',                            kcal: 225, pro: 24, carb: 30, fib: 3 },
        dinner:    { name: 'Soya Curry (50g) + 2 Roti + Salad',              kcal: 640, pro: 38, carb: 54, fib: 12 }
      },
      {
        dayName: 'Thu',
        breakfast: { name: 'Savoury Oats + Roasted Peanuts + Curd (100g)',   kcal: 330, pro: 16, carb: 44, fib: 8 },
        lunch:     { name: '2 Roti + Chole + Salad',                         kcal: 560, pro: 24, carb: 74, fib: 15 },
        snack:     { name: 'Greek Yogurt (200g)',                            kcal: 195, pro: 19, carb: 10, fib: 2 },
        pre:       { name: 'Milk (250ml) + Whey Scoop',                      kcal: 265, pro: 30, carb: 15, fib: 1 },
        dinner:    { name: 'Vegetable Dal + Sautéed Tofu (150g) + Salad',    kcal: 620, pro: 36, carb: 46, fib: 14 }
      },
      {
        dayName: 'Fri',
        breakfast: { name: 'Sprouts Poha + Lemon + Curd (100g)',             kcal: 325, pro: 16, carb: 46, fib: 8 },
        lunch:     { name: 'Paneer Pulao (120g) + Cucumber Raita',           kcal: 590, pro: 32, carb: 62, fib: 10 },
        snack:     { name: 'Apple + Roasted Chana (40g)',                    kcal: 245, pro: 9,  carb: 40, fib: 9 },
        pre:       { name: 'Banana + Whey Scoop',                            kcal: 225, pro: 24, carb: 30, fib: 3 },
        dinner:    { name: 'Dal (1.5 cups) + 2 Roti + Soya Tikki + Salad',   kcal: 630, pro: 38, carb: 62, fib: 13 }
      },
      {
        dayName: 'Sat',
        breakfast: { name: '2 Besan Chilla + Paneer Crumbles (50g)',         kcal: 345, pro: 22, carb: 34, fib: 7 },
        lunch:     { name: 'Moong Dal Khichdi + Curd (150g)',                kcal: 555, pro: 28, carb: 70, fib: 12 },
        snack:     { name: 'Buttermilk + Sprouts (1.5 cups)',                kcal: 235, pro: 17, carb: 33, fib: 10 },
        pre:       { name: 'Milk (250ml) + Whey Scoop',                      kcal: 265, pro: 30, carb: 15, fib: 1 },
        dinner:    { name: 'Paneer Tikka (160g) + Big Salad',                kcal: 610, pro: 38, carb: 24, fib: 12 }
      },
      {
        dayName: 'Sun',
        breakfast: { name: '2 Ragi Idli + Sambar + Curd (100g)',             kcal: 330, pro: 16, carb: 48, fib: 8 },
        lunch:     { name: 'Rice + Sambar + Curd (180g) + Veg Poriyal',      kcal: 570, pro: 26, carb: 76, fib: 12 },
        snack:     { name: 'Fruit + Nuts (20g)',                             kcal: 250, pro: 6,  carb: 27, fib: 7 },
        pre:       { name: 'Banana + Whey Scoop',                            kcal: 225, pro: 24, carb: 30, fib: 3 },
        dinner:    { name: 'Soya Chunks (50g) + 2 Roti + Salad',             kcal: 635, pro: 38, carb: 54, fib: 13 }
      }
    ],
    4: [
      {
        dayName: 'Mon',
        breakfast: { name: 'Moong Dal Chilla (2) + Hung Curd (100g)',        kcal: 330, pro: 21, carb: 36, fib: 8 },
        lunch:     { name: 'Paneer Paratha (120g Paneer) + Curd (150g)',     kcal: 600, pro: 34, carb: 56, fib: 9 },
        snack:     { name: 'Seasonal Fruit + Chia/Flax (1 tbsp)',            kcal: 185, pro: 4,  carb: 30, fib: 9 },
        pre:       { name: 'Banana + Whey Scoop',                            kcal: 225, pro: 24, carb: 30, fib: 3 },
        dinner:    { name: 'Dal (1.5 cups) + 2 Roti + Green Salad',          kcal: 580, pro: 26, carb: 70, fib: 14 }
      },
      {
        dayName: 'Tue',
        breakfast: { name: 'Overnight Protein Oats + Apple + Chia',          kcal: 340, pro: 20, carb: 44, fib: 9 },
        lunch:     { name: 'Rajma Rice + Kachumber Salad',                   kcal: 560, pro: 22, carb: 78, fib: 15 },
        snack:     { name: 'Greek Yogurt (200g)',                            kcal: 195, pro: 19, carb: 10, fib: 2 },
        pre:       { name: 'Milk (250ml) + Whey Scoop',                      kcal: 265, pro: 30, carb: 15, fib: 1 },
        dinner:    { name: 'Tofu Bhurji (180g) + Sautéed Veggies',           kcal: 600, pro: 36, carb: 30, fib: 12 }
      },
      {
        dayName: 'Wed',
        breakfast: { name: 'Soya Upma + Mint Chutney + Curd (100g)',         kcal: 340, pro: 23, carb: 38, fib: 8 },
        lunch:     { name: '2 Roti + Dal + Sabzi + Salad',                   kcal: 550, pro: 24, carb: 74, fib: 14 },
        snack:     { name: 'Roasted Chana (50g) + Fruit',                    kcal: 250, pro: 11, carb: 42, fib: 10 },
        pre:       { name: 'Banana + Whey Scoop',                            kcal: 225, pro: 24, carb: 30, fib: 3 },
        dinner:    { name: 'Soya Pulao (50g) + Curd Raita',                  kcal: 620, pro: 36, carb: 60, fib: 12 }
      },
      {
        dayName: 'Thu',
        breakfast: { name: 'Paneer Bhurji Toast (2 Multigrain Slices)',      kcal: 350, pro: 23, carb: 34, fib: 7 },
        lunch:     { name: 'Chole Rice + Curd (150g)',                       kcal: 580, pro: 28, carb: 76, fib: 14 },
        snack:     { name: 'Sprouts Bowl (1.5 cups)',                        kcal: 210, pro: 15, carb: 31, fib: 10 },
        pre:       { name: 'Milk (250ml) + Whey Scoop',                      kcal: 265, pro: 30, carb: 15, fib: 1 },
        dinner:    { name: 'Paneer Curry (150g) + 1 Roti + Big Salad',       kcal: 615, pro: 36, carb: 36, fib: 11 }
      },
      {
        dayName: 'Fri',
        breakfast: { name: 'Besan Vegetable Chilla (2) + Curd (100g)',       kcal: 330, pro: 18, carb: 38, fib: 8 },
        lunch:     { name: 'Veg Khichdi + Curd (180g)',                      kcal: 560, pro: 28, carb: 72, fib: 12 },
        snack:     { name: 'Fruit + Mixed Nuts (20g)',                       kcal: 250, pro: 6,  carb: 27, fib: 7 },
        pre:       { name: 'Banana + Whey Scoop',                            kcal: 225, pro: 24, carb: 30, fib: 3 },
        dinner:    { name: 'Tofu (180g) + Sautéed Vegetables + Soup',        kcal: 610, pro: 38, carb: 32, fib: 13 }
      },
      {
        dayName: 'Sat',
        breakfast: { name: '2 Idli + Sambar + Sprouts Side',                 kcal: 330, pro: 17, carb: 48, fib: 9 },
        lunch:     { name: 'Soya Rice Bowl (50g Soya) + Salad',              kcal: 590, pro: 34, carb: 68, fib: 12 },
        snack:     { name: 'Buttermilk + Roasted Chana (45g)',               kcal: 235, pro: 12, carb: 33, fib: 9 },
        pre:       { name: 'Milk (250ml) + Whey Scoop',                      kcal: 265, pro: 30, carb: 15, fib: 1 },
        dinner:    { name: 'Dal (1.5 cups) + 2 Roti + Salad',                kcal: 575, pro: 26, carb: 70, fib: 14 }
      },
      {
        dayName: 'Sun',
        breakfast: { name: 'Vegetable Dalia + Hung Curd (100g)',             kcal: 330, pro: 18, carb: 44, fib: 9 },
        lunch:     { name: 'Paneer Bhurji (150g) + 2 Roti',                  kcal: 620, pro: 36, carb: 44, fib: 8 },
        snack:     { name: 'Greek Yogurt (180g) + Apple',                    kcal: 265, pro: 19, carb: 30, fib: 6 },
        pre:       { name: 'Banana + Whey Scoop',                            kcal: 225, pro: 24, carb: 30, fib: 3 },
        dinner:    { name: 'Rajma + Big Vegetable Salad',                    kcal: 550, pro: 24, carb: 66, fib: 16 }
      }
    ]
  };

  // Searchable 36-item Indian Pure Vegetarian Food Database
  const FOOD_LIBRARY = [
    // Protein heroes
    { name: 'Paneer (150 g)', portion: '150 g', kcal: 390, pro: 27, carb: 6, fib: 0, cat: 'protein', slots: ['lunch','dinner','breakfast'] },
    { name: 'Low-Fat Paneer / Tofu (150 g)', portion: '150 g', kcal: 210, pro: 24, carb: 5, fib: 2, cat: 'protein', slots: ['lunch','dinner','breakfast'] },
    { name: 'Soya Chunks Dry (50 g)', portion: '50 g dry', kcal: 172, pro: 25, carb: 16, fib: 7, cat: 'protein', slots: ['lunch','dinner'] },
    { name: 'Greek Yogurt / Hung Curd (200 g)', portion: '200 g', kcal: 190, pro: 19, carb: 10, fib: 0, cat: 'protein', slots: ['breakfast','snack','lunch'] },
    { name: 'Whey Protein (1 Scoop)', portion: '1 scoop', kcal: 120, pro: 24, carb: 3, fib: 0, cat: 'protein', slots: ['pre','breakfast','snack'] },
    { name: 'Cooked Dal (1.5 cups)', portion: '1.5 cups', kcal: 260, pro: 14, carb: 38, fib: 10, cat: 'protein', slots: ['lunch','dinner'] },
    { name: 'Milk Toned (250 ml)', portion: '250 ml', kcal: 150, pro: 8, carb: 12, fib: 0, cat: 'protein', slots: ['pre','breakfast'] },
    { name: 'Moong Dal Chilla (2 pcs)', portion: '2 medium', kcal: 260, pro: 16, carb: 34, fib: 7, cat: 'protein', slots: ['breakfast','dinner'] },
    { name: 'Besan Paneer Chilla (2 pcs)', portion: '2 medium', kcal: 330, pro: 21, carb: 30, fib: 7, cat: 'protein', slots: ['breakfast','dinner'] },
    { name: 'Paneer Tikka (150 g)', portion: '150 g', kcal: 360, pro: 28, carb: 9, fib: 3, cat: 'protein', slots: ['dinner','snack'] },
    { name: 'Soya Bhurji Bowl (50 g)', portion: '1 bowl', kcal: 245, pro: 26, carb: 18, fib: 7, cat: 'protein', slots: ['dinner','lunch'] },
    { name: 'Spiced Buttermilk / Chaas (300 ml)', portion: '1 glass', kcal: 85, pro: 6, carb: 8, fib: 0, cat: 'protein', slots: ['snack','lunch'] },

    // Complex Carbs
    { name: 'Whole Wheat Roti (1 pc)', portion: '1 medium', kcal: 110, pro: 3.5, carb: 22, fib: 3, cat: 'carbs', slots: ['lunch','dinner'] },
    { name: 'Jowar / Bajra Bhakri (1 pc)', portion: '1 medium', kcal: 125, pro: 3.5, carb: 25, fib: 4, cat: 'carbs', slots: ['lunch','dinner'] },
    { name: 'Steamed Brown Rice (1 cup)', portion: '1 cup cooked', kcal: 215, pro: 5, carb: 45, fib: 3.5, cat: 'carbs', slots: ['lunch','dinner'] },
    { name: 'Steamed White Rice (1 cup)', portion: '1 cup cooked', kcal: 205, pro: 4.2, carb: 45, fib: 1, cat: 'carbs', slots: ['lunch','dinner'] },
    { name: 'Banana (1 medium)', portion: '1 medium', kcal: 105, pro: 1.3, carb: 27, fib: 3, cat: 'carbs', slots: ['pre','breakfast','snack'] },
    { name: 'Roasted Chana (40 g)', portion: '40 g', kcal: 150, pro: 8, carb: 24, fib: 6, cat: 'carbs', slots: ['snack','pre'] },
    { name: 'Rolled Oats (40 g dry)', portion: '40 g dry', kcal: 155, pro: 5.5, carb: 27, fib: 4.5, cat: 'carbs', slots: ['breakfast'] },
    { name: 'Vegetable Poha (1 bowl)', portion: '1 bowl', kcal: 250, pro: 6, carb: 44, fib: 5, cat: 'carbs', slots: ['breakfast'] },
    { name: 'Idli (2 pcs) + Sambar', portion: '2 idlis', kcal: 240, pro: 9, carb: 44, fib: 5, cat: 'carbs', slots: ['breakfast'] },
    { name: 'Rajma Curry (1.5 cups)', portion: '1.5 cups', kcal: 280, pro: 15, carb: 44, fib: 11, cat: 'carbs', slots: ['lunch','dinner'] },
    { name: 'Chole Masala (1.5 cups)', portion: '1.5 cups', kcal: 290, pro: 14, carb: 46, fib: 11, cat: 'carbs', slots: ['lunch','dinner'] },
    { name: 'Vegetable Khichdi (1.5 cups)', portion: '1.5 cups', kcal: 310, pro: 12, carb: 52, fib: 7, cat: 'carbs', slots: ['lunch','dinner'] },
    { name: 'Roasted Makhana (30 g)', portion: '30 g', kcal: 110, pro: 3, carb: 23, fib: 4, cat: 'carbs', slots: ['snack','pre'] },
    { name: 'Sweet Potato Boiled (150 g)', portion: '150 g', kcal: 130, pro: 2.5, carb: 30, fib: 4.5, cat: 'carbs', slots: ['pre','snack'] },

    // Fibre & Veggies
    { name: 'Green Kachumber Salad (1 big bowl)', portion: '200 g', kcal: 70, pro: 2.5, carb: 13, fib: 7, cat: 'fibre', slots: ['lunch','dinner'] },
    { name: 'Mixed Moong Sprouts (1 cup)', portion: '1 cup', kcal: 140, pro: 10, carb: 22, fib: 7, cat: 'fibre', slots: ['snack','breakfast'] },
    { name: 'Seasonal Stir-Fry Sabzi (1.5 cups)', portion: '1.5 cups', kcal: 135, pro: 4, carb: 18, fib: 8, cat: 'fibre', slots: ['lunch','dinner'] },
    { name: 'Guava (1 medium)', portion: '1 fruit', kcal: 95, pro: 3, carb: 20, fib: 8, cat: 'fibre', slots: ['snack','breakfast'] },
    { name: 'Apple (1 medium)', portion: '1 fruit', kcal: 95, pro: 0.5, carb: 25, fib: 4.5, cat: 'fibre', slots: ['snack','breakfast'] },
    { name: 'Broccoli & Bell Pepper Stir-Fry', portion: '1.5 cups', kcal: 110, pro: 5, carb: 14, fib: 7.5, cat: 'fibre', slots: ['dinner','lunch'] },
    { name: 'Palak / Methi Sabzi (1.5 cups)', portion: '1.5 cups', kcal: 120, pro: 5, carb: 14, fib: 8, cat: 'fibre', slots: ['lunch','dinner'] },
    { name: 'Chia & Flaxseed Mix (1 tbsp)', portion: '1 tbsp', kcal: 65, pro: 2.5, carb: 5, fib: 5, cat: 'fibre', slots: ['breakfast','snack'] },
    { name: 'Papaya Bowl (200 g)', portion: '1 bowl', kcal: 86, pro: 1, carb: 22, fib: 4, cat: 'fibre', slots: ['breakfast','snack'] },
    { name: 'Clear Vegetable Soup (1 bowl)', portion: '1 bowl', kcal: 85, pro: 3, carb: 14, fib: 5, cat: 'fibre', slots: ['dinner','snack'] }
  ];

  // Meal Swap Presets per Slot
  const MEAL_SWAPS = {
    breakfast: [
      { name: '2 Moong Dal Chilla + Mint Chutney + Curd (100g)', kcal: 330, pro: 21, carb: 38, fib: 8 },
      { name: 'Besan Paneer Chilla (2 pcs) + Green Chutney', kcal: 340, pro: 22, carb: 32, fib: 7 },
      { name: 'Protein Oats Bowl (40g Oats + Milk + Chia + Whey 0.5)', kcal: 345, pro: 24, carb: 42, fib: 8 },
      { name: 'Sprouts Vegetable Poha + Curd (100g)', kcal: 320, pro: 15, carb: 48, fib: 8 },
      { name: '2 Idli + Sambar + Hung Curd Dip (100g)', kcal: 330, pro: 17, carb: 48, fib: 7 },
      { name: 'Paneer Stuffed Multigrain Toast (2) + Green Tea', kcal: 350, pro: 22, carb: 34, fib: 7 },
      { name: 'Soya Granules Upma + Mint Chutney', kcal: 330, pro: 24, carb: 38, fib: 9 },
      { name: 'Fasting Window — Black Coffee / Green Tea / Water (16:8)', kcal: 0, pro: 0, carb: 0, fib: 0 }
    ],
    lunch: [
      { name: '2 Roti, Dal (1.5 cups), Sabzi, Curd (150g)', kcal: 560, pro: 31, carb: 68, fib: 12 },
      { name: 'Rajma Rice + Curd (150g) + Salad', kcal: 570, pro: 28, carb: 76, fib: 13 },
      { name: 'Paneer Rice Bowl (120g Paneer) + Veggies', kcal: 590, pro: 30, carb: 66, fib: 9 },
      { name: '2 Roti + Chole + Cucumber Onion Salad', kcal: 560, pro: 24, carb: 74, fib: 14 },
      { name: 'Soya Pulao (50g dry) + Curd Raita (150g)', kcal: 590, pro: 36, carb: 64, fib: 12 },
      { name: 'Veg Millet Khichdi + Curd (180g) + Salad', kcal: 555, pro: 27, carb: 70, fib: 13 }
    ],
    snack: [
      { name: 'Apple + Roasted Chana (40g)', kcal: 245, pro: 9, carb: 40, fib: 9 },
      { name: 'Mixed Moong Sprouts Chaat (1.5 cups)', kcal: 215, pro: 15, carb: 32, fib: 10 },
      { name: 'Guava + Hung Curd (200g)', kcal: 265, pro: 20, carb: 26, fib: 8 },
      { name: 'Greek Yogurt (200g) + Roasted Flaxseeds', kcal: 230, pro: 21, carb: 13, fib: 5 },
      { name: 'Spiced Buttermilk + Roasted Chana (45g)', kcal: 235, pro: 12, carb: 33, fib: 9 },
      { name: 'Roasted Makhana (30g) + Fruit + Green Tea', kcal: 205, pro: 5, carb: 42, fib: 8 }
    ],
    pre: [
      { name: 'Banana + 1 Scoop Whey (in water)', kcal: 225, pro: 24, carb: 30, fib: 3 },
      { name: 'Milk (250ml) + 1 Scoop Whey', kcal: 265, pro: 30, carb: 15, fib: 1 },
      { name: 'Banana + Milk (250ml)', kcal: 255, pro: 9, carb: 39, fib: 3 },
      { name: 'Boiled Sweet Potato (150g) + Black Coffee', kcal: 135, pro: 2.5, carb: 30, fib: 4.5 },
      { name: 'Banana + Roasted Chana (25g)', kcal: 195, pro: 6, carb: 42, fib: 6.5 }
    ],
    dinner: [
      { name: 'Paneer Bhurji (150g) + 1 Roti + Kachumber Salad', kcal: 610, pro: 38, carb: 32, fib: 8 },
      { name: 'Soya Chunks Curry (50g dry) + 2 Roti + Salad', kcal: 640, pro: 36, carb: 56, fib: 11 },
      { name: 'Tofu Bhurji (180g) + 2 Roti + Green Salad', kcal: 645, pro: 40, carb: 48, fib: 11 },
      { name: 'Paneer Tikka (180g) + Grilled Veggies Salad', kcal: 640, pro: 40, carb: 26, fib: 12 },
      { name: 'Dal (1.5 cups) + Grilled Paneer Salad (150g)', kcal: 610, pro: 38, carb: 36, fib: 11 },
      { name: 'Grilled Tofu (180g) + Stir-Fry Broccoli & Veggies', kcal: 590, pro: 36, carb: 30, fib: 13 }
    ]
  };

  const WORKOUT_PLAN = [
    { day: 'Monday',    routine: 'Chest + 20 min walking',    focus: 'Upper Push & LISS Cardio',   exercises: ['Incline Dumbbell Press 3x12', 'Machine Chest Press 3x12', 'Pec Deck Fly 3x15', '20 Min Brisk Incline Walk'] },
    { day: 'Tuesday',   routine: 'Back + 15 min cycling',     focus: 'Upper Pull & Endurance',     exercises: ['Lat Pulldown 3x12', 'Seated Cable Row 3x12', 'Face Pulls 3x15', '15 Min Stationary Cycling'] },
    { day: 'Wednesday', routine: '30 min walking + mobility', focus: 'Active Recovery & Joints',   exercises: ['30 Min Steady Walk', 'Hip & Thoracic Mobility 10m', 'Cat-Cow & Hamstring Stretch', 'Core Dead Bug 3x10'] },
    { day: 'Thursday',  routine: 'Legs + 15 min cycling',     focus: 'Lower Body Strength',        exercises: ['Leg Press 3x12', 'Bodyweight/Goblet Squats 3x10', 'Seated Leg Curl 3x12', '15 Min Cycling Cool-down'] },
    { day: 'Friday',    routine: 'Shoulders + walking',       focus: 'Posture & Core Stability',   exercises: ['Seated Dumbbell Overhead Press 3x12', 'Lateral Raises 3x15', 'Rear Delt Fly 3x15', '20 Min Treadmill Walk'] },
    { day: 'Saturday',  routine: 'Full body + cardio',        focus: 'Metabolic Conditioning',     exercises: ['Circuit: Push-ups/Incline + Rows 3x12', 'Step-ups 3x12', 'Plank Hold 3x30s', '20 Min Cardio Mix'] },
    { day: 'Sunday',    routine: 'Rest and recovery',         focus: 'Sleep, Hydration & Stretch', exercises: ['Light 15 Min Evening Stroll', 'Full Body Foam Roll / Stretch', 'Meal Prep for Next Week'] }
  ];

  const HABIT_LABELS = [
    'Followed daily calorie target',
    'Hit daily protein target',
    'Completed night gym workout or steps',
    'Drank 2.5–3.0 L water',
    'Avoided sugary drinks & fried snacks',
    'Slept 7–9 hours'
  ];

  return { WEEK_TITLES, MEAL_SLOTS, BASE_WEEK_PLANS, FOOD_LIBRARY, MEAL_SWAPS, WORKOUT_PLAN, HABIT_LABELS };
})();
