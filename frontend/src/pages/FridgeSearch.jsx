import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import StarRating from '../components/StarRating'
import { getAverageRating } from '../utils/ratingUtils'
import { getDifficultyIcon } from '../utils/difficultyIcons'
import { getCategoryColor, getCategoryBgColor, getCategoryBorderColor } from '../utils/categoryColors'
import '../styles/RecipesList.css'
import '../styles/FridgeSearch.css'

function FridgeSearch() {
  const [recipes, setRecipes] = useState([])
  const [availableIngredients, setAvailableIngredients] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [matchedRecipes, setMatchedRecipes] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchRecipes()
  }, [])

  useEffect(() => {
    if (availableIngredients.length > 0) {
      findMatchingRecipes()
    } else {
      setMatchedRecipes([])
    }
  }, [availableIngredients, recipes])

  const fetchRecipes = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/recipes')
      if (!response.ok) {
        throw new Error('Failed to fetch recipes')
      }
      const data = await response.json()
      setRecipes(data)
    } catch (err) {
      console.error('Error fetching recipes:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    setInputValue(e.target.value)
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      addIngredient(inputValue.trim())
    }
  }

  const addIngredient = (ingredient) => {
    const normalized = ingredient.toLowerCase().trim()
    if (normalized && !availableIngredients.includes(normalized)) {
      setAvailableIngredients([...availableIngredients, normalized])
      setInputValue('')
    }
  }

  const removeIngredient = (ingredient) => {
    setAvailableIngredients(availableIngredients.filter(ing => ing !== ingredient))
  }

  const clearAll = () => {
    setAvailableIngredients([])
  }

  const findMatchingRecipes = () => {
    if (availableIngredients.length === 0) {
      setMatchedRecipes([])
      return
    }

    const matches = recipes.map(recipe => {
      const recipeIngredients = recipe.ingredients.map(ing => ing.toLowerCase())
      
      // Count how many available ingredients match recipe ingredients
      let matchCount = 0
      const matchedItems = []

      availableIngredients.forEach(availableIng => {
        // Check if any recipe ingredient contains or is contained by available ingredient
        recipeIngredients.forEach(recipeIng => {
          // Normalize ingredients for better matching
          const normalizedAvailable = availableIng.toLowerCase()
          const normalizedRecipe = recipeIng.toLowerCase()
          
          // Check for exact match or partial match
          if (normalizedRecipe.includes(normalizedAvailable) || 
              normalizedAvailable.includes(normalizedRecipe) ||
              normalizedRecipe.split(/[,\s]+/).some(word => word === normalizedAvailable) ||
              normalizedAvailable.split(/[,\s]+/).some(word => word === normalizedRecipe)) {
            if (!matchedItems.includes(availableIng)) {
              matchCount++
              matchedItems.push(availableIng)
            }
          }
        })
      })

      const matchPercentage = (matchCount / availableIngredients.length) * 100
      
      return {
        recipe,
        matchCount,
        matchPercentage,
        matchedItems
      }
    }).filter(match => match.matchCount > 0)
      .sort((a, b) => {
        // Sort by match percentage (descending), then by match count
        if (b.matchPercentage !== a.matchPercentage) {
          return b.matchPercentage - a.matchPercentage
        }
        return b.matchCount - a.matchCount
      })

    setMatchedRecipes(matches)
  }

  const getMatchBadgeColor = (percentage) => {
    if (percentage >= 80) return '#4caf50' // Green
    if (percentage >= 50) return '#FFE066' // Yellow
    return '#FF6B6B' // Red
  }

  if (loading) {
    return (
      <div className="fridge-search-page">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading recipes...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="fridge-search-page">
      <div className="fridge-search-header">
        <h1>🍽️ What's in Your Fridge?</h1>
        <p className="fridge-subtitle">Enter the ingredients you have, and we'll find recipes you can make!</p>
      </div>

      <div className="ingredient-input-section">
        <div className="ingredient-input-container">
          <input
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            onKeyPress={handleKeyPress}
            placeholder="Type an ingredient and press Enter (e.g., chicken, tomatoes, pasta)"
            className="ingredient-input"
          />
          <button 
            onClick={() => addIngredient(inputValue)}
            disabled={!inputValue.trim()}
            className="add-ingredient-button"
          >
            ➕ Add
          </button>
        </div>

        {availableIngredients.length > 0 && (
          <div className="ingredients-tags">
            <div className="tags-header">
              <span>Your Ingredients ({availableIngredients.length})</span>
              <button onClick={clearAll} className="clear-all-tags-button">
                Clear All
              </button>
            </div>
            <div className="tags-list">
              {availableIngredients.map((ingredient, index) => (
                <span key={index} className="ingredient-tag">
                  {ingredient}
                  <button
                    onClick={() => removeIngredient(ingredient)}
                    className="remove-tag-button"
                    title="Remove"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {matchedRecipes.length > 0 ? (
        <div className="matched-recipes-section">
          <h2>🍳 Recipes You Can Make ({matchedRecipes.length})</h2>
          <div className="recipes-grid">
            {matchedRecipes.map(({ recipe, matchCount, matchPercentage, matchedItems }) => (
              <Link 
                to={`/recipe/${recipe.id}`} 
                key={recipe.id} 
                className="recipe-card card-slide-in"
              >
                <div className="recipe-match-badge" style={{ backgroundColor: getMatchBadgeColor(matchPercentage) }}>
                  {Math.round(matchPercentage)}% Match ({matchCount}/{availableIngredients.length})
                </div>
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
                  <div className="matched-ingredients-preview">
                    <strong>Matches: </strong>
                    {matchedItems.slice(0, 3).join(', ')}
                    {matchedItems.length > 3 && ` +${matchedItems.length - 3} more`}
                  </div>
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
        </div>
      ) : availableIngredients.length > 0 ? (
        <div className="no-matches">
          <div className="no-matches-icon">🔍</div>
          <p>No recipes found with your ingredients</p>
          <p className="no-matches-hint">Try adding different ingredients or check spelling</p>
        </div>
      ) : (
        <div className="empty-state-fridge">
          <div className="empty-icon">🍽️</div>
          <p>Start by adding ingredients you have in your fridge!</p>
        </div>
      )}
    </div>
  )
}

export default FridgeSearch

