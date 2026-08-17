import { useState } from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import RecipeCard from '../RecipeCard/RecipeCard';
import './CookbookCard.css';

function CookbookEntryCard({ entry, onUpdateNotes, onDelete }) {
  const { _id, recipeId, title, category, imageUrl, notes, addedAt } = entry;
  const [isEditing, setIsEditing] = useState(false);
  const [draftNotes, setDraftNotes] = useState(notes || '');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSave = async () => {
    setSaving(true);
<<<<<<< HEAD
    await onUpdateNotes(_id, draftNotes);
    setSaving(false);
    setIsEditing(false);
=======
    try {
      await onUpdateNotes(_id, draftNotes);
      setIsEditing(false);
    } catch {
      // CookbookPage displays the request error; keep the draft available for a retry.
    } finally {
      setSaving(false);
    }
>>>>>>> feat/ahmed
  };

  const handleCancel = () => {
    setDraftNotes(notes || '');
    setIsEditing(false);
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(`Remove "${title}" from your cookbook?`);
    if (!confirmed) return;

    setDeleting(true);
<<<<<<< HEAD
    await onDelete(_id);
=======
    try {
      await onDelete(_id);
    } catch {
      // The page displays the error; allow the user to retry the removal.
      setDeleting(false);
    }
>>>>>>> feat/ahmed
  };

  return (
    <div className="cookbook-entry-card">
      <Link to={`/recipes/${recipeId}`} className="cookbook-entry-card__link">
        <RecipeCard title={title} category={category} imageUrl={imageUrl} />
      </Link>

      <div className="cookbook-entry-card__info">
        {isEditing ? (
          <>
            <label className="visually-hidden" htmlFor={`notes-${_id}`}>
              Notes for {title}
            </label>
            <textarea
              id={`notes-${_id}`}
              className="cookbook-entry-card__notes-input"
              value={draftNotes}
              onChange={(e) => setDraftNotes(e.target.value)}
              rows={2}
            />
            <div className="cookbook-entry-card__actions">
              <button type="button" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </button>
              <button type="button" onClick={handleCancel} disabled={saving}>
                Cancel
              </button>
            </div>
          </>
        ) : (
          <>
            {notes && <p className="cookbook-entry-card__notes">{notes}</p>}
            <button
              type="button"
              className="cookbook-entry-card__edit-btn"
              onClick={() => setIsEditing(true)}
            >
              Edit notes
            </button>
            <button
              type="button"
              className="cookbook-entry-card__delete-btn"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? 'Removing...' : 'Delete'}
            </button>
          </>
        )}

        <span className="cookbook-entry-card__date">
          Added {new Date(addedAt).toLocaleDateString()}
        </span>
      </div>
    </div>
  );
}

CookbookEntryCard.propTypes = {
  entry: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    recipeId: PropTypes.string.isRequired,
    title: PropTypes.string,
    category: PropTypes.string,
    imageUrl: PropTypes.string,
    notes: PropTypes.string,
    addedAt: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)]),
  }).isRequired,
  onUpdateNotes: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};

<<<<<<< HEAD
export default CookbookEntryCard;
=======
export default CookbookEntryCard;
>>>>>>> feat/ahmed
