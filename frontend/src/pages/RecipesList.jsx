import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import StarRating from '../components/StarRating'
import { getAverageRating } from '../utils/ratingUtils'
import { getDifficultyIcon } from '../utils/difficultyIcons'
import { getCategoryColor, getCategoryBgColor, getCategoryBorderColor } from '../utils/categoryColors'
import { getRecipeOfTheDay } from '../utils/recipeOfTheDay'
import { getCurrentSeason, getCurrentHoliday, getSeasonalRecipes, getHolidayRecipes } from '../utils/seasonal'
import '../styles/RecipesList.css'

function RecipesList() {
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const location = useLocation()

  const fetchRecipes = async () => {
    try {
      setLoading(true)
      setError(null)
      // Use proxy route - Vite will forward /api to backend
      const response = await fetch('/api/recipes')
      if (!response.ok) {
        throw new Error(`Failed to fetch recipes: ${response.status} ${response.statusText}`)
      }
      const data = await response.json()
      setRecipes(data)
    } catch (err) {
      console.error('Error fetching recipes:', err)
      setError(`Failed to load recipes. ${err.message}. Make sure the backend is running on port 5000.`)
    } finally {
      setLoading(false)
    }
  }

  // Fetch recipes on component mount and when location changes to this page
  useEffect(() => {
    fetchRecipes()
  }, [location.pathname]) // Refetch when navigating to this route

  if (loading) {
    return (
      <div className="recipes-list-page">
        <div className="loading">Loading recipes...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="recipes-list-page">
        <div className="error">
          <p>Failed to Load Recipes</p>
          <p>{error}</p>
          <button onClick={fetchRecipes} className="retry-button">
            🔄 Retry
          </button>
        </div>
      </div>
    )
  }

  const handleRandomRecipe = () => {
    if (recipes.length === 0) return
    const randomIndex = Math.floor(Math.random() * recipes.length)
    const randomRecipe = recipes[randomIndex]
    window.location.href = `/recipe/${randomRecipe.id}`
  }

  const recipeOfTheDay = recipes.length > 0 ? getRecipeOfTheDay(recipes) : null

  const handleRecipeOfTheDay = () => {
    if (recipeOfTheDay) {
      window.location.href = `/recipe/${recipeOfTheDay.id}`
    }
  }

  return (
    <div className="recipes-list-page page-enter">
      <div className="recipes-header">
        <h1 className="fade-in-up">All Recipes</h1>
        <div className="recipes-header-buttons">
          {recipeOfTheDay && (
            <button onClick={handleRecipeOfTheDay} className="recipe-of-day-button-header">
              ⭐ Recipe of the Day
            </button>
          )}
          {recipes.length > 0 && (
            <button onClick={handleRandomRecipe} className="random-recipe-button">
              🎲 Surprise Me!
            </button>
          )}
        </div>
      </div>
      
      {recipes.length === 0 ? (
        <div className="empty-state">
          <p>No recipes found. Be the first to add a recipe!</p>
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

export default RecipesList
