import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import StarRating from '../components/StarRating'
import ThemeToggle from '../components/ThemeToggle'
import { getAverageRating } from '../utils/ratingUtils'
import { getDifficultyIcon } from '../utils/difficultyIcons'
import { getCategoryColor, getCategoryBgColor, getCategoryBorderColor } from '../utils/categoryColors'
import '../styles/Profile.css'
import '../styles/RecipesList.css'

function Profile() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [userRecipes, setUserRecipes] = useState([])
  const [favoriteRecipes, setFavoriteRecipes] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('info') // 'info', 'recipes', 'favorites', 'badges', 'challenges'

  useEffect(() => {
    loadProfileData()
  }, [])

  const loadProfileData = async () => {
    try {
      setLoading(true)
      
      // Get user from localStorage
      const userData = localStorage.getItem('user')
      if (!userData) {
        navigate('/login')
        return
      }
      
      const userObj = JSON.parse(userData)
      setUser(userObj)

      // Fetch all recipes to find user's recipes
      const recipesResponse = await fetch('/api/recipes')
      if (recipesResponse.ok) {
        const allRecipes = await recipesResponse.json()
        // Filter recipes by authorId (matching user id)
        const myRecipes = allRecipes.filter(recipe => recipe.authorId === userObj.id)
        setUserRecipes(myRecipes)
      }

      // Load favorites from database
      const token = localStorage.getItem('token')
      if (token) {
        try {
          const favResponse = await fetch('/api/favorites', {
            headers: {
              'Authorization': token
            }
          })
          if (favResponse.ok) {
            const favoriteIds = await favResponse.json()
            if (favoriteIds && favoriteIds.length > 0) {
              const favoritePromises = favoriteIds.map(async (id) => {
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
              const favorites = await Promise.all(favoritePromises)
              setFavoriteRecipes(favorites.filter(r => r !== null))
            } else {
              // Ensure empty array is set if no favorites
              setFavoriteRecipes([])
            }
          } else {
            setFavoriteRecipes([])
          }
        } catch (error) {
          console.error('Error loading favorites:', error)
          setFavoriteRecipes([])
        }
      } else {
        setFavoriteRecipes([])
      }
    } catch (error) {
      console.error('Error loading profile:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="profile-page">
        <div className="loading">Loading profile...</div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="profile-page">
        <div className="error">
          <p>Please log in to view your profile</p>
          <button onClick={() => navigate('/login')} className="error-button">
            Go to Login
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="profile-avatar">
          <span className="avatar-icon">👤</span>
        </div>
        <div className="profile-info">
          <h1>{user.username}</h1>
          <p className="profile-email">{user.email}</p>
          <p className="profile-meta">
            Member since {new Date(user.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>

      <div className="profile-stats">
        <div className="stat-card">
          <div className="stat-number">{userRecipes.length}</div>
          <div className="stat-label">Recipes Created</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{favoriteRecipes.length}</div>
          <div className="stat-label">Favorites</div>
        </div>
      </div>

      <div className="profile-tabs">
        <button
          className={`tab-button ${activeTab === 'info' ? 'active' : ''}`}
          onClick={() => setActiveTab('info')}
        >
          Profile Info
        </button>
        <button
          className={`tab-button ${activeTab === 'recipes' ? 'active' : ''}`}
          onClick={() => setActiveTab('recipes')}
        >
          My Recipes ({userRecipes.length})
        </button>
        <button
          className={`tab-button ${activeTab === 'favorites' ? 'active' : ''}`}
          onClick={() => setActiveTab('favorites')}
        >
          Favorites ({favoriteRecipes.length})
        </button>
      </div>

      <div className="profile-content">
        {activeTab === 'info' && (
          <div className="profile-info-section">
            <div className="info-card">
              <h2>Account Information</h2>
              <div className="info-row">
                <span className="info-label">Username:</span>
                <span className="info-value">{user.username}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Email:</span>
                <span className="info-value">{user.email}</span>
              </div>
              <div className="info-row">
                <span className="info-label">User ID:</span>
                <span className="info-value">#{user.id}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Member Since:</span>
                <span className="info-value">
                  {new Date(user.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </span>
              </div>
              <div className="info-row">
                <span className="info-label">Theme:</span>
                <span className="info-value">
                  <ThemeToggle />
                </span>
              </div>
            </div>
            <div className="profile-actions">
              <button 
                onClick={() => {
                  localStorage.removeItem('token')
                  localStorage.removeItem('user')
                  navigate('/login')
                }} 
                className="logout-button"
              >
                Logout
              </button>
            </div>
          </div>
        )}

        {activeTab === 'recipes' && (
          <div className="profile-recipes-section">
            {userRecipes.length === 0 ? (
              <div className="empty-state">
                <p>You haven't created any recipes yet.</p>
                <Link to="/add-recipe" className="link-button">Create Your First Recipe</Link>
              </div>
            ) : (
              <div className="recipes-grid">
                {userRecipes.map(recipe => (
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
        )}

        {activeTab === 'favorites' && (
          <div className="profile-favorites-section">
            {favoriteRecipes.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">💔</div>
                <p>You don't have any favorite recipes yet.</p>
                <p className="empty-state-subtext">Start adding recipes to your favorites to see them here!</p>
                <Link to="/" className="link-button">Browse Recipes</Link>
              </div>
            ) : (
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
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Profile

