import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import './BrowsePage.css';

function BrowsePage() {
  const [recipes, setRecipes] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [maxTime, setMaxTime] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
<<<<<<< HEAD
=======
    const controller = new AbortController();
>>>>>>> feat/ahmed
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    if (maxTime) params.set('maxTime', maxTime);

    setLoading(true);
<<<<<<< HEAD
    api
      .get(`/recipes?${params.toString()}`)
      .then((data) => setRecipes(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
=======
    setError('');
    api
      .get(`/recipes?${params.toString()}`, { signal: controller.signal })
      .then((data) => setRecipes(data))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message);
      })
      .finally(() => {
        // An aborted older request must not hide the loading state of its replacement.
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
>>>>>>> feat/ahmed
  }, [search, category, maxTime]);

  return (
    <div className="browse-page">
      <h1>Browse Recipes</h1>

      <div className="browse-filters">
        <div className="browse-filters__field">
          <label htmlFor="browse-search">Search</label>
          <input
            id="browse-search"
            type="text"
            placeholder="Search by recipe title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="browse-filters__field">
          <label htmlFor="browse-category">Category</label>
          <select
            id="browse-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All categories</option>
            <option value="breakfast">Breakfast</option>
            <option value="lunch">Lunch</option>
            <option value="dinner">Dinner</option>
            <option value="dessert">Dessert</option>
          </select>
        </div>

        <div className="browse-filters__field">
          <label htmlFor="browse-max-time">Max prep time (minutes)</label>
          <input
            id="browse-max-time"
            type="number"
            min="1"
            placeholder="Any"
            value={maxTime}
            onChange={(e) => setMaxTime(e.target.value)}
          />
        </div>
      </div>

      {loading && <p className="browse-status">Loading recipes...</p>}
      {error && <p className="browse-status">{error}</p>}
      {!loading && !error && <p className="browse-status">{recipes.length} recipes found</p>}

      <div className="recipe-grid">
        {recipes.slice(0, 60).map((recipe) => (
          <Link key={recipe._id} to={`/recipes/${recipe._id}`} className="recipe-card">
            <div className="recipe-card-image">
              {recipe.imageUrl ? (
                <img src={recipe.imageUrl} alt={recipe.title} />
              ) : (
                <div className="recipe-card-image-placeholder">No photo</div>
              )}
            </div>
            <h2>{recipe.title}</h2>
            <div className="meta">
              {recipe.category} &middot; {recipe.prepTime} min
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default BrowsePage;
