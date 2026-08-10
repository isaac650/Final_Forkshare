import { useParams, useNavigate, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import './RecipeDetailPage.css';

function RecipeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [recipe, setRecipe] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    api
      .get(`/recipes/${id}`)
      .then((data) => setRecipe(data))
      .catch((err) => setError(err.message));
  }, [id]);

  const handleSaveToCookbook = () => {
    setSaving(true);
    setSaveMessage('');

    api
      .post('/cookbook', { recipeId: id, notes: '' })
      .then(() => setSaveMessage('Saved to your cookbook!'))
      .catch((err) => setSaveMessage(err.message))
      .finally(() => setSaving(false));
  };

  const handleDelete = () => {
    const confirmed = window.confirm(`Delete "${recipe.title}"? This can't be undone.`);
    if (!confirmed) return;

    setDeleting(true);
    setDeleteError('');
    api
      .delete(`/recipes/${id}`)
      .then(() => navigate('/'))
      .catch((err) => {
        setDeleteError(err.message);
        setDeleting(false);
      });
  };

  if (error) {
    return <p className="recipe-page__error">{error}</p>;
  }

  if (!recipe) {
    return <p className="recipe-page__loading">Loading recipe...</p>;
  }

  const isOwner = user && recipe.author && user.id === recipe.author;

  return (
    <div className="recipe-page">
      {recipe.imageUrl ? (
        <img src={recipe.imageUrl} alt={recipe.title} className="recipe-page__image" />
      ) : (
        <div className="recipe-page__image recipe-page__image--placeholder">No photo</div>
      )}

      <h1 className="recipe-page__title">{recipe.title}</h1>
      <span className="recipe-page__category">{recipe.category}</span>

      <div className="recipe-page__actions">
        <button
          type="button"
          className="recipe-page__save-button"
          onClick={handleSaveToCookbook}
          disabled={saving}
        >
          {saving ? 'Saving...' : '♡ Save to Cookbook'}
        </button>

        {isOwner && (
          <>
            <Link to={`/recipes/${id}/edit`} className="recipe-page__edit-button">
              Edit Recipe
            </Link>
            <button
              type="button"
              className="recipe-page__delete-button"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? 'Deleting...' : 'Delete Recipe'}
            </button>
          </>
        )}
      </div>
      {saveMessage && <p className="recipe-page__save-message">{saveMessage}</p>}
      {deleteError && <p className="recipe-page__error">{deleteError}</p>}

      <section>
        <h2>Prep Time</h2>
        <p>{recipe.prepTime} minutes</p>
      </section>

      {recipe.ingredients?.length > 0 && (
        <section>
          <h2>Ingredients</h2>
          <ul className="recipe-page__ingredients">
            {recipe.ingredients.map((ingredient, i) => (
              <li key={i}>{ingredient}</li>
            ))}
          </ul>
        </section>
      )}

      {recipe.steps?.length > 0 && (
        <section>
          <h2>Steps</h2>
          <ol className="recipe-page__instructions">
            {recipe.steps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}

export default RecipeDetailPage;
