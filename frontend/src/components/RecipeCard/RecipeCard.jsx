// displays some information about a single recipe - links to the recipe's detail page
import PropTypes from 'prop-types';
import './RecipeCard.css';

function RecipeCard({ title, category, imageUrl }) {
  return (
    <div className="recipe-card">
      {imageUrl ? (
        <img src={imageUrl} alt={title} className="recipe-card__image" />
      ) : (
        <div className="recipe-card__image recipe-card__image--placeholder">No photo</div>
      )}
      <div className="recipe-card__content">
        <h2 className="recipe-card__title">{title}</h2>
        <span className="recipe-card__category">{category}</span>
      </div>
    </div>
  );
}

RecipeCard.propTypes = {
  title: PropTypes.string.isRequired,
  category: PropTypes.string,
  imageUrl: PropTypes.string,
};

RecipeCard.defaultProps = {
  category: '',
  imageUrl: '',
};

export default RecipeCard;
