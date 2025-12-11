import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import StarRating from '../components/StarRating'
import { getAverageRating } from '../utils/ratingUtils'
import { getDifficultyIcon } from '../utils/difficultyIcons'
import { getCategoryColor, getCategoryBgColor, getCategoryBorderColor } from '../utils/categoryColors'
import '../styles/RecipesList.css'

function CommunityFeed() {
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchCommunityRecipes()
  }, [])

  const fetchCommunityRecipes = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch('/api/community/recipes')
      if (!response.ok) {
        throw new Error(`Failed to fetch community recipes: ${response.status} ${response.statusText}`)
      }
      const data = await response.json()
      setRecipes(data)
    } catch (err) {
      console.error('Error fetching community recipes:', err)
      setError(`Failed to load community recipes. ${err.message}. Make sure the backend is running on port 5000.`)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="recipes-list-page">
        <div className="loading">Loading community recipes...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="recipes-list-page">
        <div className="error">
          <p>Failed to Load Community Recipes</p>
          <p>{error}</p>
          <button onClick={fetchCommunityRecipes} className="retry-button">
            🔄 Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="recipes-list-page page-enter">
      <div className="recipes-header">
        <h1 className="fade-in-up">🌍 Community Recipes</h1>
        <p style={{ marginTop: '1rem', color: 'var(--text-light)', fontSize: '1.1rem' }}>
          Discover recipes shared by cooks from around the world!
        </p>
      </div>
      
      {recipes.length === 0 ? (
        <div className="empty-state">
          <p>No community recipes yet. Be the first to share a recipe!</p>
          <Link to="/add-recipe" className="link-button">Add Recipe</Link>
        </div>
      ) : (
        <div className="recipes-grid">
          {recipes.map((recipe, index) => (
            <Link 
              key={recipe.id}
              to={`/recipe/${recipe.id}`} 
              className="recipe-card card-slide-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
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
          ))}
        </div>
      )}
    </div>
  )
}

export default CommunityFeed

