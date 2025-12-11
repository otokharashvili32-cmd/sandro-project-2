import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import StarRating from '../components/StarRating'
import CookingMoodSelector from '../components/CookingMoodSelector'
import { getAverageRating } from '../utils/ratingUtils'
import { getDifficultyIcon } from '../utils/difficultyIcons'
import { getCategoryColor, getCategoryBgColor, getCategoryBorderColor } from '../utils/categoryColors'
import '../styles/RecipesList.css'
import '../styles/Search.css'

function Search() {
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const location = useLocation()
  
  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({
    category: '',
    difficulty: '',
    maxPrepTime: '',
    maxCookTime: '',
    maxServings: ''
  })
  const [selectedMood, setSelectedMood] = useState(null)

  const fetchRecipes = async () => {
    try {
      setLoading(true)
      setError(null)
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

  useEffect(() => {
    fetchRecipes()
  }, [location.pathname])

  // Filter recipes based on search term and filters
  const filteredRecipes = recipes.filter(recipe => {
    // Mood filter (applied first)
    if (selectedMood && !selectedMood.filter(recipe)) {
      return false
    }

    // Search filter (title, category, difficulty)
    const matchesSearch = !searchTerm || 
      recipe.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      recipe.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      recipe.difficulty.toLowerCase().includes(searchTerm.toLowerCase())

    // Category filter
    const matchesCategory = !filters.category || recipe.category === filters.category

    // Difficulty filter
    const matchesDifficulty = !filters.difficulty || recipe.difficulty === filters.difficulty

    // Prep time filter (max)
    const matchesPrepTime = !filters.maxPrepTime || recipe.prepTime <= parseInt(filters.maxPrepTime)

    // Cook time filter (max)
    const matchesCookTime = !filters.maxCookTime || recipe.cookTime <= parseInt(filters.maxCookTime)

    // Servings filter (max)
    const matchesServings = !filters.maxServings || recipe.servings <= parseInt(filters.maxServings)

    return matchesSearch && matchesCategory && matchesDifficulty && 
           matchesPrepTime && matchesCookTime && matchesServings
  })

  // Get unique categories and difficulties for filter dropdowns
  const categories = [...new Set(recipes.map(r => r.category))].sort()
  const difficulties = [...new Set(recipes.map(r => r.difficulty))].sort()

  const handleFilterChange = (name, value) => {
    setFilters({
      ...filters,
      [name]: value
    })
  }

  const clearFilters = () => {
    setSearchTerm('')
    setFilters({
      category: '',
      difficulty: '',
      maxPrepTime: '',
      maxCookTime: '',
      maxServings: ''
    })
    setSelectedMood(null)
  }

  const handleMoodSelect = (mood) => {
    setSelectedMood(mood)
    // Clear other filters when mood is selected
    if (mood) {
      setSearchTerm('')
      setFilters({
        category: '',
        difficulty: '',
        maxPrepTime: '',
        maxCookTime: '',
        maxServings: ''
      })
    }
  }

  const hasActiveFilters = searchTerm || 
    filters.category || filters.difficulty || 
    filters.maxPrepTime || filters.maxCookTime || filters.maxServings

  if (loading) {
    return (
      <div className="search-page">
        <div className="loading">Loading recipes...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="search-page">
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

  return (
    <div className="search-page">
      <h1>🔍 Search & Filter Recipes</h1>

      {/* Cooking Mood Selector */}
      <CookingMoodSelector 
        onMoodSelect={handleMoodSelect}
        selectedMood={selectedMood}
      />

      {/* Search and Filter Section */}
      <div className="search-filter-section">
        <div className="search-box">
          <input
            type="text"
            placeholder="🔍 Search by title, category, or difficulty..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filters-row">
          <div className="filter-group">
            <label htmlFor="category-filter">Category</label>
            <select
              id="category-filter"
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
              className="filter-select"
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="difficulty-filter">Difficulty</label>
            <select
              id="difficulty-filter"
              value={filters.difficulty}
              onChange={(e) => handleFilterChange('difficulty', e.target.value)}
              className="filter-select"
            >
              <option value="">All Difficulties</option>
              {difficulties.map(diff => (
                <option key={diff} value={diff}>{diff}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="max-prep-time">Max Prep Time (min)</label>
            <input
              type="number"
              id="max-prep-time"
              placeholder="Any"
              value={filters.maxPrepTime}
              onChange={(e) => handleFilterChange('maxPrepTime', e.target.value)}
              className="filter-input"
              min="1"
            />
          </div>

          <div className="filter-group">
            <label htmlFor="max-cook-time">Max Cook Time (min)</label>
            <input
              type="number"
              id="max-cook-time"
              placeholder="Any"
              value={filters.maxCookTime}
              onChange={(e) => handleFilterChange('maxCookTime', e.target.value)}
              className="filter-input"
              min="1"
            />
          </div>

          <div className="filter-group">
            <label htmlFor="max-servings">Max Servings</label>
            <input
              type="number"
              id="max-servings"
              placeholder="Any"
              value={filters.maxServings}
              onChange={(e) => handleFilterChange('maxServings', e.target.value)}
              className="filter-input"
              min="1"
            />
          </div>

          {hasActiveFilters && (
            <button onClick={clearFilters} className="clear-filters-button">
              ✕ Clear All
            </button>
          )}
        </div>

        {hasActiveFilters && (
          <div className="filter-results-info">
            Showing {filteredRecipes.length} of {recipes.length} recipes
          </div>
        )}
      </div>

      {filteredRecipes.length === 0 ? (
        <div className="empty-state">
          <p>No recipes match your search or filters.</p>
          <button onClick={clearFilters} className="link-button">
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="recipes-grid">
          {filteredRecipes.map(recipe => (
            <Link to={`/recipe/${recipe.id}`} key={recipe.id} className="recipe-card">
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

export default Search

