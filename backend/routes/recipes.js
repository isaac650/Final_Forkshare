const express = require('express');
const { ObjectId } = require('mongodb');
const { getDB } = require('../config/db');
const ensureAuth = require('../middleware/ensureAuth');

const router = express.Router();
const CATEGORIES = new Set(['breakfast', 'lunch', 'dinner', 'dessert']);

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function validateRecipe(payload, { partial = false } = {}) {
  const has = (field) => Object.prototype.hasOwnProperty.call(payload, field);
  const invalid = (field, condition) => has(field) && condition;

  if (!partial && ['title', 'ingredients', 'steps', 'prepTime', 'category'].some((field) => !has(field))) {
    return 'title, ingredients, steps, prepTime, and category are required';
  }
  if (invalid('title', (value) => typeof value !== 'string' || !value.trim())) {
    return 'title must be a non-empty string';
  }
  if (invalid('ingredients', (value) => !Array.isArray(value) || value.length === 0 || value.some((item) => typeof item !== 'string' || !item.trim()))) {
    return 'ingredients must be a non-empty list of text';
  }
  if (invalid('steps', (value) => !Array.isArray(value) || value.length === 0 || value.some((item) => typeof item !== 'string' || !item.trim()))) {
    return 'steps must be a non-empty list of text';
  }
  if (invalid('prepTime', (value) => !Number.isFinite(Number(value)) || Number(value) <= 0)) {
    return 'prepTime must be a positive number';
  }
  if (invalid('category', (value) => typeof value !== 'string' || !CATEGORIES.has(value))) {
    return 'category is invalid';
  }
  if (invalid('imageUrl', (value) => value !== null && (typeof value !== 'string' || !value.trim()))) {
    return 'imageUrl must be a URL or null';
  }
  return null;
}

router.get('/', async (req, res) => {
  try {
    const { search, category, maxTime } = req.query;
    const db = getDB();
    const query = {};

    if (search) {
      // Treat the search text literally so users cannot supply an expensive regex.
      query.title = { $regex: escapeRegex(String(search)), $options: 'i' };
    }
    if (category) {
      if (!CATEGORIES.has(category)) {
        return res.status(400).json({ error: 'category is invalid' });
      }
      query.category = category;
    }
    if (maxTime) {
      const parsedMaxTime = Number(maxTime);
      if (!Number.isFinite(parsedMaxTime) || parsedMaxTime <= 0) {
        return res.status(400).json({ error: 'maxTime must be a positive number' });
      }
      query.prepTime = { $lte: parsedMaxTime };
    }

    const recipes = await db.collection('recipes').find(query).sort({ createdAt: -1 }).toArray();
    res.json(recipes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch recipes' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const db = getDB();
    const recipe = await db.collection('recipes').findOne({ _id: new ObjectId(req.params.id) });

    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found' });
    }
    res.json(recipe);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'Invalid recipe id' });
  }
});

router.post('/', ensureAuth, async (req, res) => {
  try {
    const { title, ingredients, steps, prepTime, category, imageUrl } = req.body;

    const validationError = validateRecipe(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const db = getDB();
    const newRecipe = {
      title: title.trim(),
      ingredients: ingredients.map((item) => item.trim()),
      steps: steps.map((item) => item.trim()),
      prepTime: Number(prepTime),
      category,
      imageUrl: imageUrl || null,
      author: req.user._id,
      authorName: req.user.name,
      createdAt: new Date(),
    };

    const result = await db.collection('recipes').insertOne(newRecipe);
    res.status(201).json({ _id: result.insertedId, ...newRecipe });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create recipe' });
  }
});

router.put('/:id', ensureAuth, async (req, res) => {
  try {
    const db = getDB();
    const recipeId = new ObjectId(req.params.id);
    const recipe = await db.collection('recipes').findOne({ _id: recipeId });

    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found' });
    }
    if (recipe.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'You can only edit your own recipes' });
    }

    const { title, ingredients, steps, prepTime, category, imageUrl } = req.body;
    const validationError = validateRecipe(req.body, { partial: true });
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }
    const updates = {
      ...(title !== undefined && { title: title.trim() }),
      ...(ingredients !== undefined && { ingredients: ingredients.map((item) => item.trim()) }),
      ...(steps !== undefined && { steps: steps.map((item) => item.trim()) }),
      ...(prepTime !== undefined && { prepTime: Number(prepTime) }),
      ...(category !== undefined && { category }),
      ...(imageUrl !== undefined && { imageUrl }),
      updatedAt: new Date(),
    };

    await db.collection('recipes').updateOne({ _id: recipeId }, { $set: updates });
    const updated = await db.collection('recipes').findOne({ _id: recipeId });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update recipe' });
  }
});

router.delete('/:id', ensureAuth, async (req, res) => {
  try {
    const db = getDB();
    const recipeId = new ObjectId(req.params.id);
    const recipe = await db.collection('recipes').findOne({ _id: recipeId });

    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found' });
    }
    if (recipe.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'You can only delete your own recipes' });
    }

    await db.collection('recipes').deleteOne({ _id: recipeId });
    // Remove saved references so cookbooks never contain links to deleted recipes.
    await db.collection('cookbookEntries').deleteMany({ recipeId });
    res.json({ message: 'Recipe deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete recipe' });
  }
});

module.exports = router;
