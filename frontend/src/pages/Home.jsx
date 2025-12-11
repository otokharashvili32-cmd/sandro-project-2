import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import StarRating from '../components/StarRating'
import { getAverageRating } from '../utils/ratingUtils'
import { getDifficultyIcon } from '../utils/difficultyIcons'
import { getCategoryColor, getCategoryBgColor, getCategoryBorderColor } from '../utils/categoryColors'
import '../styles/Home.css'

function Home() {
  const [allRecipes, setAllRecipes] = useState([])
  const [communityRecipes, setCommunityRecipes] = useState([])
  const [dailySuggestions, setDailySuggestions] = useState([])
  const [trendingRecipes, setTrendingRecipes] = useState([])
  const [topCommunity, setTopCommunity] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAllData()
  }, [])

  const fetchAllData = async () => {
    try {
      setLoading(true)
      
      // Fetch all recipes and community recipes
      const [recipesRes, communityRes] = await Promise.all([
        fetch('/api/recipes'),
        fetch('/api/community/recipes')
      ])

      if (recipesRes.ok && communityRes.ok) {
        const recipes = await recipesRes.json()
        const community = await communityRes.json()
        
        setAllRecipes(recipes)
        setCommunityRecipes(community)

        // Get community recipe IDs to exclude them from daily suggestions
        const communityIds = new Set(community.map(r => r.id))
        
        // Filter out user-submitted recipes (community recipes) - only use original/hardcoded recipes
        const originalRecipes = recipes.filter(r => !communityIds.has(r.id))
        
        // Get 10 recipes from original recipes only
        // If we have fewer than 10, cycle through and repeat recipes to get to 10
        const shuffled = [...originalRecipes].sort(() => 0.5 - Math.random())
        let suggestions = []
        
        if (originalRecipes.length > 0) {
          // Cycle through recipes until we have 10
          for (let i = 0; i < 10; i++) {
            suggestions.push(shuffled[i % shuffled.length])
          }
        }
        
        setDailySuggestions(suggestions)

        // Get trending recipes (recipes with most favorites, or random if no favorites)
        const favorites = JSON.parse(localStorage.getItem('favorites') || '[]')
        const favoriteCounts = {}
        favorites.forEach(id => {
          favoriteCounts[id] = (favoriteCounts[id] || 0) + 1
        })
        
        const trending = recipes
          .map(recipe => ({
            ...recipe,
            favoriteCount: favoriteCounts[recipe.id] || 0
          }))
          .sort((a, b) => b.favoriteCount - a.favoriteCount)
          .slice(0, 4)
        
        // If no favorites, just use random recipes
        if (trending[0].favoriteCount === 0) {
          const randomTrending = [...recipes].sort(() => 0.5 - Math.random()).slice(0, 4)
          setTrendingRecipes(randomTrending)
        } else {
          setTrendingRecipes(trending)
        }

        // Get top 4 community recipes (most recent)
        const topCommunityRecipes = [...community]
          .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
          .slice(0, 4)
        setTopCommunity(topCommunityRecipes)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="home-page">
        <div className="loading">Loading...</div>
      </div>
    )
  }

  return (
    <div className="home-page">
      {/* Hero Section */}
      <div className="hero-section">
        <h1 className="hero-title">🍳 Welcome to TAPA</h1>
        <p className="hero-subtitle">Discover amazing recipes from cooks around the world</p>
        <div className="hero-actions">
          <Link to="/recipes" className="hero-button primary">Explore Recipes</Link>
          <Link to="/add-recipe" className="hero-button secondary">Share Your Recipe</Link>
        </div>
      </div>

      {/* Daily Food Suggestions */}
      <section className="home-section">
        <div className="section-header">
          <h2>🌟 Daily Food Suggestions</h2>
          <p className="section-subtitle">Today's handpicked recipes just for you</p>
        </div>
        {dailySuggestions.length > 0 ? (
          <div className="recipes-grid">
            {dailySuggestions.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>No recipes available for daily suggestions.</p>
          </div>
        )}
      </section>

      {/* Trending in the World */}
      <section className="home-section trending-section">
        <div className="section-header">
          <h2>🔥 Trending in the World</h2>
          <p className="section-subtitle">What everyone's cooking right now</p>
        </div>
        <div className="recipes-grid">
          {trendingRecipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      </section>

      {/* Community Recipes Highlight */}
      <section className="home-section community-section">
        <div className="section-header">
          <h2>🌍 From Our Community</h2>
          <p className="section-subtitle">Fresh recipes shared by home cooks worldwide</p>
          <Link to="/community" className="view-all-link">View All Community Recipes →</Link>
        </div>
        <div className="recipes-grid">
          {topCommunity.length > 0 ? (
            topCommunity.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))
          ) : (
            <div className="empty-community">
              <p>No community recipes yet. Be the first to share!</p>
              <Link to="/add-recipe" className="link-button">Add Your Recipe</Link>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

function RecipeCard({ recipe }) {
  return (
    <Link 
      to={`/recipe/${recipe.id}`} 
      className="recipe-card home-recipe-card"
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
  )
}

export default Home

