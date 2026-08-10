//GENERATE RECIPES

require('dotenv').config();
const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');

const CATEGORIES = ['breakfast', 'lunch', 'dinner', 'dessert'];

const ADJECTIVES = [
  'Quick',
  'Creamy',
  'Spicy',
  'Zesty',
  'Hearty',
  'Rustic',
  'Smoky',
  'Crispy',
  'Cozy',
  'Simple',
  'Classic',
  'Fresh',
  'Savory',
  'Sweet',
  'Garlicky',
  'Herby',
  'One-Pot',
  'Sheet-Pan',
  'Slow-Cooker',
  'Baked',
];

const MAINS = [
  'Chicken',
  'Salmon',
  'Lentil',
  'Chickpea',
  'Beef',
  'Tofu',
  'Shrimp',
  'Mushroom',
  'Sweet Potato',
  'Black Bean',
  'Turkey',
  'Pork',
  'Quinoa',
  'Zucchini',
  'Cauliflower',
  'Spinach',
  'Butternut Squash',
  'Pumpkin',
  'Egg',
  'Avocado',
  'Rice',
  'Pasta',
  'Potato',
  'Broccoli',
];

const DISH_TYPES = [
  'Stir Fry',
  'Soup',
  'Salad',
  'Tacos',
  'Curry',
  'Casserole',
  'Bowl',
  'Skillet',
  'Wrap',
  'Pancakes',
  'Muffins',
  'Bake',
  'Chili',
  'Stew',
  'Pasta',
  'Pizza',
  'Sandwich',
  'Frittata',
  'Hash',
  'Risotto',
];

const INGREDIENT_POOL = [
  'olive oil',
  'garlic',
  'onion',
  'salt',
  'black pepper',
  'lemon juice',
  'soy sauce',
  'ginger',
  'cumin',
  'paprika',
  'chili flakes',
  'butter',
  'flour',
  'eggs',
  'milk',
  'parmesan cheese',
  'mozzarella',
  'basil',
  'oregano',
  'thyme',
  'rosemary',
  'cilantro',
  'parsley',
  'tomatoes',
  'bell peppers',
  'carrots',
  'celery',
  'green onions',
  'lime juice',
  'honey',
  'brown sugar',
  'vanilla extract',
  'baking powder',
  'cinnamon',
  'coconut milk',
  'vegetable broth',
  'chicken broth',
  'white wine',
  'balsamic vinegar',
  'dijon mustard',
  'red pepper flakes',
  'sesame oil',
  'panko breadcrumbs',
  'heavy cream',
  'sour cream',
  'greek yogurt',
];

const STEP_TEMPLATES = [
  (m) => `Heat a pan over medium heat and add a drizzle of oil.`,
  (m) => `Add the ${m.toLowerCase()} and cook until browned, about 5-7 minutes.`,
  (m) => `Season with salt, pepper, and your favorite spices.`,
  (m) => `Add the remaining ingredients and stir to combine.`,
  (m) => `Reduce heat to low and let simmer for 10-15 minutes.`,
  (m) => `Taste and adjust seasoning as needed.`,
  (m) => `Serve hot, garnished with fresh herbs.`,
  (m) => `Let rest for a few minutes before serving.`,
];

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickMultiple(arr, count) {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}
// Foodish (the external food-photo API this used to depend on) turned out to
// be unreliable in practice - its JSON API returned 503s consistently, and
// its static image files didn't follow a guessable URL pattern either (their
// own GitHub repo has an open issue: "Due to free Heroku dyno limit, app
// throws error"). Rather than depend on a small, free-tier third-party
// service that can go down at any time (including during a demo), we
// generate a simple, on-brand SVG placeholder ourselves for every recipe:
// zero network calls, zero external dependency, and it's guaranteed to match
// the dish type since we pick the color/icon per dish type ourselves.
const DISH_TYPE_VISUALS = {
  Pizza: { emoji: '🍕', color: '#f2b134' },
  Pasta: { emoji: '🍝', color: '#e08e45' },
  Risotto: { emoji: '🍚', color: '#e3c16f' },
  Bowl: { emoji: '🥣', color: '#8fbc8f' },
  'Stir Fry': { emoji: '🥘', color: '#d97b45' },
  Salad: { emoji: '🥗', color: '#8fbc8f' },
  Curry: { emoji: '🍛', color: '#c9752f' },
  Chili: { emoji: '🌶️', color: '#c0392b' },
  Stew: { emoji: '🍲', color: '#a0522d' },
  Soup: { emoji: '🍜', color: '#cd853f' },
  Casserole: { emoji: '🍲', color: '#b5651d' },
  Bake: { emoji: '🍞', color: '#deb887' },
  Tacos: { emoji: '🌮', color: '#e8a33d' },
  Wrap: { emoji: '🌯', color: '#d2a679' },
  Sandwich: { emoji: '🥪', color: '#e0b374' },
  Skillet: { emoji: '🍳', color: '#cd853f' },
  Pancakes: { emoji: '🥞', color: '#f0c987' },
  Frittata: { emoji: '🍳', color: '#f0c987' },
  Hash: { emoji: '🥔', color: '#c9a06b' },
  Muffins: { emoji: '🧁', color: '#e6a4c4' },
};

const DESSERT_VISUAL = { emoji: '🍰', color: '#e6a4c4' };

function escapeXml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildPlaceholderImage(dishType) {
  // Dish type is always the more specific, accurate signal for what a
  // recipe actually is (category and dish type are picked independently,
  // so a "Soup" can land in the "dessert" category by chance - trusting
  // category over dish type would show a cake image on a soup recipe).
  const visual = DISH_TYPE_VISUALS[dishType] || DESSERT_VISUAL;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400">
    <rect width="600" height="400" fill="${visual.color}"/>
    <text x="50%" y="42%" font-size="90" text-anchor="middle" dominant-baseline="middle">${escapeXml(visual.emoji)}</text>
    <text x="50%" y="68%" font-family="Georgia, serif" font-size="28" font-weight="bold" fill="#2b2b2b" text-anchor="middle" dominant-baseline="middle">${escapeXml(dishType)}</text>
  </svg>`;

  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

function generateRecipe(authorIds) {
  const adjective = pickRandom(ADJECTIVES);
  const main = pickRandom(MAINS);
  const dishType = pickRandom(DISH_TYPES);
  const title = `${adjective} ${main} ${dishType}`;

  const category = pickRandom(CATEGORIES);
  const prepTime = Math.floor(Math.random() * 86) + 5; // 5–90 minutes

  const ingredientCount = Math.floor(Math.random() * 5) + 4; // 4–8 ingredients
  const ingredients = [`${main.toLowerCase()}`, ...pickMultiple(INGREDIENT_POOL, ingredientCount)];

  const stepCount = Math.floor(Math.random() * 3) + 4; // 4–6 steps
  const steps = pickMultiple(STEP_TEMPLATES, stepCount).map((fn) => fn(main));

  const author = pickRandom(authorIds);

  return {
    title,
    ingredients,
    steps,
    prepTime,
    category,
    imageUrl: buildPlaceholderImage(dishType),
    author: author._id,
    authorName: author.name,
    createdAt: new Date(),
  };
}

async function ensureSeedAuthors(db) {
  const existingUsers = await db.collection('users').find({}).limit(10).toArray();
  if (existingUsers.length > 0) {
    console.log(`Using ${existingUsers.length} existing user(s) as recipe authors.`);
    return existingUsers;
  }

  console.log('No existing users found — creating 2 seed authors.');
  const passwordHash = await bcrypt.hash('seed-password-123', 10);
  const seedUsers = [
    {
      name: 'Marcus Reed',
      email: 'marcus.seed@forkshare.dev',
      passwordHash,
      createdAt: new Date(),
    },
    { name: 'Priya Patel', email: 'priya.seed@forkshare.dev', passwordHash, createdAt: new Date() },
  ];
  const result = await db.collection('users').insertMany(seedUsers);
  return seedUsers.map((u, i) => ({ ...u, _id: Object.values(result.insertedIds)[i] }));
}

async function seed() {
  const client = new MongoClient(process.env.MONGO_URI);

  try {
    await client.connect();
    const db = client.db('forkshare');
    console.log('Connected to MongoDB (forkshare database)');

    const authors = await ensureSeedAuthors(db);
    const TOTAL_RECIPES = 1200; // comfortably over the 1k requirement
    const recipes = [];
    for (let i = 0; i < TOTAL_RECIPES; i++) {
      recipes.push(generateRecipe(authors));
      if (i % 100 === 0) console.log(`Generated ${i}/${TOTAL_RECIPES}...`);
    }

    console.log(`Inserting ${recipes.length} synthetic recipes...`);
    const result = await db.collection('recipes').insertMany(recipes);
    console.log(`Done. Inserted ${result.insertedCount} recipes.`);

    const totalCount = await db.collection('recipes').countDocuments();
    console.log(`Total recipes in collection now: ${totalCount}`);
  } catch (err) {
    console.error('Seeding failed:', err);
  } finally {
    await client.close();
  }
}

seed();