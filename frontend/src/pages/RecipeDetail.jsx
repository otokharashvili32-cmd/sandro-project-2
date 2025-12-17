import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import StarRating from '../components/StarRating'
import CommentSection from '../components/CommentSection'
import ShareButtons from '../components/ShareButtons'
import StepByStepMode from '../components/StepByStepMode'
import CookingTimer from '../components/CookingTimer'
import { getUserRating, saveUserRating, getAverageRating } from '../utils/ratingUtils'
import { getDifficultyIcon } from '../utils/difficultyIcons'
import { getCategoryColor, getCategoryBgColor, getCategoryBorderColor } from '../utils/categoryColors'
import { trackRecipeView, trackRecipeFavorite } from '../utils/achievements'
import { calculateRecipeNutrition } from '../utils/nutrition'
import '../styles/RecipeDetail.css'

// Shopping List utility functions
const addToShoppingList = (ingredients) => {
  const existing = JSON.parse(localStorage.getItem('shoppingList') || '[]')
  const newItems = ingredients.filter(item => !existing.includes(item))
  const updated = [...existing, ...newItems]
  localStorage.setItem('shoppingList', JSON.stringify(updated))
  return newItems.length
}

function RecipeDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [recipe, setRecipe] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isFavorite, setIsFavorite] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)
  const [userRating, setUserRating] = useState(null)
  const [averageRating, setAverageRating] = useState(null)
  const [checkedIngredients, setCheckedIngredients] = useState([])
  const [recommendations, setRecommendations] = useState([])
  
  // Get current user from localStorage - computed on each render to ensure it's up to date
  const getUser = () => {
    const userData = localStorage.getItem('user')
    return userData ? JSON.parse(userData) : null
  }
  
  // Compute canEdit based on current recipe and user
  const canEdit = () => {
    const user = getUser()
    if (!user) return false
    if (user.role === 'admin') return true
    if (!recipe) return false
    return recipe.authorId === user.id
  }

  useEffect(() => {
    fetchRecipe()
    checkFavorite()
    loadRating()
    loadCheckedIngredients()
    // Track recipe view for achievements
    trackRecipeView(parseInt(id))
  }, [id])

  useEffect(() => {
    if (recipe) {
      fetchRecommendations()
    }
  }, [recipe])
  
  const [nutrition, setNutrition] = useState(null)
  
  useEffect(() => {
    if (recipe) {
      const nutritionData = calculateRecipeNutrition(recipe)
      setNutrition(nutritionData)
    }
  }, [recipe])

  const loadRating = () => {
    const recipeId = parseInt(id)
    const rating = getUserRating(recipeId)
    const avgRating = getAverageRating(recipeId)
    setUserRating(rating)
    setAverageRating(avgRating)
  }

  const handleRatingChange = (rating) => {
    const recipeId = parseInt(id)
    saveUserRating(recipeId, rating)
    setUserRating(rating)
    // Update average rating (for now, it's just the user's rating)
    setAverageRating(rating)
  }

  const loadCheckedIngredients = () => {
    const recipeId = parseInt(id)
    const saved = JSON.parse(localStorage.getItem(`checkedIngredients_${recipeId}`) || '[]')
    setCheckedIngredients(saved)
  }

  const toggleIngredient = (index) => {
    const recipeId = parseInt(id)
    const newChecked = checkedIngredients.includes(index)
      ? checkedIngredients.filter(i => i !== index)
      : [...checkedIngredients, index]
    
    setCheckedIngredients(newChecked)
    localStorage.setItem(`checkedIngredients_${recipeId}`, JSON.stringify(newChecked))
  }

  const resetIngredients = () => {
    const recipeId = parseInt(id)
    setCheckedIngredients([])
    localStorage.removeItem(`checkedIngredients_${recipeId}`)
  }

  const fetchRecommendations = async () => {
    try {
      const response = await fetch(`/api/recipes/${id}/recommendations`)
      if (response.ok) {
        const data = await response.json()
        setRecommendations(data)
      }
    } catch (error) {
      console.error('Error fetching recommendations:', error)
    }
  }

  const fetchRecipe = async () => {
    try {
      setLoading(true)
      // Use proxy route
      const response = await fetch(`/api/recipes/${id}`)
      if (!response.ok) {
        throw new Error('Recipe not found')
      }
      const data = await response.json()
      setRecipe(data)
      setError(null)
    } catch (err) {
      setError(err.message)
      console.error('Error fetching recipe:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = () => {
    navigate(`/recipe/${id}/edit`)
  }

  const handleDeleteClick = () => {
    setShowDeleteModal(true)
    setDeleteError(null)
  }

  const handleDeleteConfirm = async () => {
    try {
      setDeleting(true)
      setDeleteError(null)

      // Call DELETE endpoint
      const response = await fetch(`/api/recipes/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to delete recipe')
      }

      // Remove from favorites if it's favorited (handled automatically by database foreign key cascade)

      // Redirect to recipes list
      navigate('/', { replace: true })
    } catch (err) {
      setDeleteError(err.message)
      console.error('Error deleting recipe:', err)
    } finally {
      setDeleting(false)
    }
  }

  const handleDeleteCancel = () => {
    setShowDeleteModal(false)
    setDeleteError(null)
  }

  const checkFavorite = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        setIsFavorite(false)
        return
      }

      const response = await fetch(`/api/favorites/check/${id}`, {
        headers: {
          'Authorization': token
        }
      })

      if (response.ok) {
        const data = await response.json()
        setIsFavorite(data.favorited)
      }
    } catch (error) {
      console.error('Error checking favorite:', error)
      setIsFavorite(false)
    }
  }

  const toggleFavorite = async () => {
    try {
      const token = localStorage.getItem('token')
      
      if (!token) {
        alert('Please log in to favorite recipes.')
        navigate('/login')
        return
      }

      const recipeId = parseInt(id)
      
      const response = await fetch('/api/favorites/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token
        },
        body: JSON.stringify({ recipeId })
      })

      if (response.ok) {
        const data = await response.json()
        setIsFavorite(data.favorited)
        if (data.favorited) {
          trackRecipeFavorite(recipeId)
        }
      } else {
        const errorData = await response.json()
        alert(`Failed to toggle favorite: ${errorData.error || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('Error toggling favorite:', error)
      alert('Failed to toggle favorite. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="recipe-detail-page">
        <div className="loading">Loading recipe...</div>
      </div>
    )
  }

  if (error || !recipe) {
    return (
      <div className="recipe-detail-page">
        <div className="error">
          <p>Recipe Not Found</p>
          <p>{error || 'The recipe you are looking for does not exist.'}</p>
          <button onClick={() => navigate('/')} className="error-button">
            ← Back to Recipes
          </button>
          <button onClick={fetchRecipe} className="retry-button">
            🔄 Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="recipe-detail-page page-enter">
      <button onClick={() => navigate(-1)} className="back-button slide-in-left">← Back</button>
      
      <div className="recipe-header fade-in-up">
        <div className="recipe-image-large scale-in">
          {recipe.image ? (
            <img src={recipe.image} alt={recipe.title} />
          ) : (
            <div className="recipe-image-placeholder-large">
              <span>🍳</span>
            </div>
          )}
        </div>
        <div className="recipe-header-info">
          <h1>{recipe.title}</h1>
          <p className="recipe-description">{recipe.description}</p>
          <div className="recipe-meta-large">
            <span>⏱️ Prep: {recipe.prepTime} min | Cook: {recipe.cookTime} min</span>
            <span>👥 Serves: {recipe.servings}</span>
            <span>📁 {recipe.category}</span>
            <span title={recipe.difficulty}>{getDifficultyIcon(recipe.difficulty)} {recipe.difficulty}</span>
          </div>
          <div className="recipe-rating-section">
            <div className="rating-label">Rate this recipe:</div>
            <StarRating 
              rating={userRating || 0} 
              onRatingChange={handleRatingChange}
              size="large"
            />
            {averageRating && (
              <div className="average-rating">
                Average: <StarRating rating={averageRating} readonly={true} size="small" />
              </div>
            )}
          </div>
          <div className="recipe-actions">
            <button 
              onClick={toggleFavorite} 
              className={`action-button favorite-button ${isFavorite ? 'favorited' : ''}`}
            >
              {isFavorite ? '❤️ Remove from Favorites' : '🤍 Add to Favorites'}
            </button>
            {canEdit() && (
              <button 
                onClick={handleEdit} 
                className="action-button edit-button"
              >
                ✏️ Edit Recipe
              </button>
            )}
            {canEdit() && (
              <button 
                onClick={handleDeleteClick} 
                className="action-button delete-button"
                disabled={deleting}
              >
                {deleting ? '⏳ Deleting...' : '🗑️ Delete Recipe'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Cooking Timer */}
      {recipe && (
        <CookingTimer prepTime={recipe.prepTime} cookTime={recipe.cookTime} />
      )}

      {/* Nutrition Information */}
      {nutrition && (
        <div className="nutrition-section">
          <h2>📊 Nutritional Information</h2>
          <div className="nutrition-disclaimer">
            <small>⚠️ Estimated values - for informational purposes only</small>
          </div>
          <div className="nutrition-grid">
            <div className="nutrition-card">
              <div className="nutrition-label">Calories</div>
              <div className="nutrition-value">{nutrition.perServing.calories}</div>
              <div className="nutrition-unit">per serving</div>
            </div>
            <div className="nutrition-card">
              <div className="nutrition-label">Protein</div>
              <div className="nutrition-value">{nutrition.perServing.protein}g</div>
              <div className="nutrition-unit">per serving</div>
            </div>
            <div className="nutrition-card">
              <div className="nutrition-label">Carbs</div>
              <div className="nutrition-value">{nutrition.perServing.carbs}g</div>
              <div className="nutrition-unit">per serving</div>
            </div>
            <div className="nutrition-card">
              <div className="nutrition-label">Fat</div>
              <div className="nutrition-value">{nutrition.perServing.fat}g</div>
              <div className="nutrition-unit">per serving</div>
            </div>
          </div>
          <div className="nutrition-total">
            <small>Total recipe: {nutrition.total.calories} calories ({nutrition.servings} servings)</small>
          </div>
        </div>
      )}

      <div className="recipe-content">
        <div className="ingredients-section slide-in-left">
          <div className="ingredients-header">
            <h2>Ingredients</h2>
            <div className="ingredients-header-buttons">
              <button 
                onClick={() => {
                  const added = addToShoppingList(recipe.ingredients)
                  alert(`${added} new ingredient${added !== 1 ? 's' : ''} added to shopping list!`)
                }}
                className="add-to-shopping-list-button"
                title="Add all ingredients to shopping list"
              >
                🛒 Add to Shopping List
              </button>
              {checkedIngredients.length > 0 && (
                <button onClick={resetIngredients} className="reset-ingredients-button">
                  🔄 Reset
                </button>
              )}
            </div>
          </div>
          <ul className="ingredients-checklist">
            {recipe.ingredients.map((ingredient, index) => (
              <li 
                key={index}
                className={`ingredient-item ${checkedIngredients.includes(index) ? 'checked' : ''}`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <label className="ingredient-checkbox-label">
                  <input
                    type="checkbox"
                    checked={checkedIngredients.includes(index)}
                    onChange={() => toggleIngredient(index)}
                    className="ingredient-checkbox"
                  />
                  <span className="ingredient-text">{ingredient}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>

        <div className="instructions-section slide-in-right">
          <h2>Instructions</h2>
          <StepByStepMode instructions={recipe.instructions} />
          <ol className="instructions-list">
            {recipe.instructions.map((instruction, index) => (
              <li key={index}>{instruction}</li>
            ))}
          </ol>
        </div>
      </div>

      {/* Share Buttons */}
      {recipe && <ShareButtons recipe={recipe} />}

      {/* Comments Section */}
      <CommentSection recipeId={parseInt(id)} />

      {/* Recommendations Section */}
      {recommendations.length > 0 && (
        <div className="recommendations-section">
          <h2>🍽️ You Might Also Like</h2>
          <div className="recommendations-grid">
            {recommendations.map((rec) => (
              <Link 
                key={rec.id} 
                to={`/recipe/${rec.id}`} 
                className="recommendation-card"
              >
                <div className="recommendation-image">
                  {rec.image ? (
                    <img src={rec.image} alt={rec.title} />
                  ) : (
                    <div className="recommendation-placeholder">
                      <span>🍳</span>
                    </div>
                  )}
                </div>
                <div className="recommendation-info">
                  <h3>{rec.title}</h3>
                  <p className="recommendation-meta">
                    <span>{getDifficultyIcon(rec.difficulty)} {rec.difficulty}</span>
                    <span>⏱️ {rec.prepTime + rec.cookTime} min</span>
                  </p>
                  {rec.category && (
                    <span 
                      className="recommendation-category"
                      style={{
                        backgroundColor: getCategoryBgColor(rec.category),
                        color: getCategoryColor(rec.category),
                        borderColor: getCategoryBorderColor(rec.category)
                      }}
                    >
                      {rec.category}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={handleDeleteCancel}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>⚠️ Delete Recipe</h2>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to delete <strong>"{recipe.title}"</strong>?</p>
              <p className="modal-warning">This action cannot be undone.</p>
              {deleteError && (
                <div className="modal-error">
                  <p>❌ {deleteError}</p>
                </div>
              )}
            </div>
            <div className="modal-actions">
              <button
                onClick={handleDeleteCancel}
                className="modal-button cancel-button"
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="modal-button confirm-delete-button"
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete Recipe'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default RecipeDetail

