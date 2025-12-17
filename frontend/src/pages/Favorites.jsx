import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import StarRating from '../components/StarRating'
import { getAverageRating } from '../utils/ratingUtils'
import { getDifficultyIcon } from '../utils/difficultyIcons'
import { getCategoryColor, getCategoryBgColor, getCategoryBorderColor } from '../utils/categoryColors'
import '../styles/RecipesList.css'

function Favorites() {
  const [favoriteRecipes, setFavoriteRecipes] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadFavorites()
  }, [])

  const loadFavorites = async () => {
    try {
      setLoading(true)
      
      // Get token from localStorage
      const token = localStorage.getItem('token')
      if (!token) {
        setFavoriteRecipes([])
        setLoading(false)
        return
      }

      // Fetch favorites from API
      const response = await fetch('/api/favorites', {
        headers: {
          'Authorization': token
        }
      })

      if (!response.ok) {
        if (response.status === 401) {
          setFavoriteRecipes([])
          setLoading(false)
          return
        }
        throw new Error('Failed to load favorites')
      }

      const favoriteIds = await response.json()
      
      if (favoriteIds.length === 0) {
        setFavoriteRecipes([])
        setLoading(false)
        return
      }

      // Fetch each favorite recipe
      const recipePromises = favoriteIds.map(async (id) => {
        try {
          const res = await fetch(`/api/recipes/${id}`)
          if (res.ok) {
            return await res.json()
          }
          return null
        } catch (error) {
          return null
        }
      })

      const recipes = await Promise.all(recipePromises)
      const validRecipes = recipes.filter(recipe => recipe !== null)
      
      setFavoriteRecipes(validRecipes)
    } catch (error) {
      console.error('Error loading favorites:', error)
    } finally {
      setLoading(false)
    }
  }

  const removeFavorite = async (recipeId) => {
    try {
      const token = localStorage.getItem('token')
      if (!token) return

      // Use toggle endpoint to remove favorite
      const response = await fetch('/api/favorites/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token
        },
        body: JSON.stringify({ recipeId })
      })

      if (response.ok) {
        loadFavorites() // Reload to update UI
      }
    } catch (error) {
      console.error('Error removing favorite:', error)
    }
  }

  if (loading) {
    return (
      <div className="recipes-list-page">
        <div className="loading">Loading favorites...</div>
      </div>
    )
  }

  if (favoriteRecipes.length === 0) {
    return (
      <div className="recipes-list-page">
        <h1>❤️ My Favorites</h1>
        <div className="empty-state">
          <div className="empty-state-icon">💔</div>
          <p>You don't have any favorite recipes yet.</p>
          <p className="empty-state-subtext">Start adding recipes to your favorites to see them here!</p>
          <Link to="/" className="link-button">Browse Recipes</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="recipes-list-page">
      <h1>❤️ My Favorites</h1>
      <div className="recipes-grid">
        {favoriteRecipes.map(recipe => (
          <div key={recipe.id} className="recipe-card favorite-card">
            <div className="favorite-badge">❤️</div>
            <Link to={`/recipe/${recipe.id}`} className="recipe-link">
              <div className="recipe-image">
                {recipe.image ? (
                  <img src={recipe.image} alt={recipe.title} />
                ) : (
                  <div className="recipe-image-placeholder">
                    <span>🍳</span>
                  </div>
                )}
              </div>
              <div className="recipe-info">
                <h2>{recipe.title}</h2>
                <p className="recipe-description">{recipe.description}</p>
                <div className="recipe-meta">
                  <span>⏱️ {recipe.prepTime + recipe.cookTime} min</span>
                  <span>👥 {recipe.servings} servings</span>
                  <span 
                    className="category-tag"
                    style={{
                      backgroundColor: getCategoryBgColor(recipe.category),
                      borderColor: getCategoryBorderColor(recipe.category),
                      color: getCategoryColor(recipe.category)
                    }}
                  >
                    📁 {recipe.category}
                  </span>
                  <span title={recipe.difficulty}>{getDifficultyIcon(recipe.difficulty)} {recipe.difficulty}</span>
                </div>
                {getAverageRating(recipe.id) && (
                  <div className="recipe-card-rating">
                    <StarRating 
                      rating={getAverageRating(recipe.id)} 
                      readonly={true} 
                      size="small" 
                    />
                  </div>
                )}
              </div>
            </Link>
            <button 
              onClick={() => removeFavorite(recipe.id)} 
              className="remove-favorite-button"
              title="Remove from favorites"
            >
              ❌ Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Favorites

