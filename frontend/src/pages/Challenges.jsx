import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import '../styles/Challenges.css'

function Challenges() {
  const [recipes, setRecipes] = useState([])
  const [challenges, setChallenges] = useState([])
  const [loading, setLoading] = useState(true)
  const [showChallengePicker, setShowChallengePicker] = useState(false)

  useEffect(() => {
    fetchRecipes()
    loadChallenges()
  }, [])

  useEffect(() => {
    saveChallenges()
  }, [challenges])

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

  const loadChallenges = () => {
    const saved = JSON.parse(localStorage.getItem('recipeChallenges') || '[]')
    setChallenges(saved)
  }

  const saveChallenges = () => {
    localStorage.setItem('recipeChallenges', JSON.stringify(challenges))
  }

  const createWeeklyChallenge = () => {
    if (recipes.length === 0) return

    // Pick a random recipe
    const randomRecipe = recipes[Math.floor(Math.random() * recipes.length)]
    
    // Get start of current week (Monday)
    const today = new Date()
    const dayOfWeek = today.getDay() === 0 ? 6 : today.getDay() - 1
    const startOfWeek = new Date(today)
    startOfWeek.setDate(today.getDate() - dayOfWeek)
    startOfWeek.setHours(0, 0, 0, 0)

    // Get end of week (Sunday)
    const endOfWeek = new Date(startOfWeek)
    endOfWeek.setDate(startOfWeek.getDate() + 6)
    endOfWeek.setHours(23, 59, 59, 999)

    const newChallenge = {
      id: Date.now(),
      recipe: randomRecipe,
      startDate: startOfWeek.toISOString(),
      endDate: endOfWeek.toISOString(),
      status: 'pending', // 'pending', 'accepted', 'completed'
      completedAt: null
    }

    setChallenges([...challenges, newChallenge])
  }

  const acceptChallenge = (challengeId) => {
    setChallenges(challenges.map(challenge => 
      challenge.id === challengeId 
        ? { ...challenge, status: 'accepted' }
        : challenge
    ))
  }

  const completeChallenge = (challengeId) => {
    setChallenges(challenges.map(challenge => 
      challenge.id === challengeId 
        ? { ...challenge, status: 'completed', completedAt: new Date().toISOString() }
        : challenge
    ))
  }

  const removeChallenge = (challengeId) => {
    setChallenges(challenges.filter(challenge => challenge.id !== challengeId))
  }

  const getCurrentChallenge = () => {
    const now = new Date()
    return challenges.find(challenge => {
      const start = new Date(challenge.startDate)
      const end = new Date(challenge.endDate)
      return now >= start && now <= end && challenge.status !== 'completed'
    })
  }

  const getChallengeHistory = () => {
    return challenges.filter(challenge => challenge.status === 'completed')
  }

  const currentChallenge = getCurrentChallenge()
  const history = getChallengeHistory()

  if (loading) {
    return (
      <div className="challenges-page">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading challenges...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="challenges-page">
      <div className="challenges-header">
        <h1>🎯 Recipe Challenges</h1>
        <p className="challenges-subtitle">Take on weekly cooking challenges!</p>
        <button onClick={createWeeklyChallenge} className="create-challenge-button">
          ➕ Create Weekly Challenge
        </button>
      </div>

      {currentChallenge ? (
        <div className="current-challenge-section">
          <h2>🔥 Current Challenge</h2>
          <div className={`challenge-card ${currentChallenge.status}`}>
            <div className="challenge-header">
              <div className="challenge-recipe">
                <Link to={`/recipe/${currentChallenge.recipe.id}`} className="challenge-recipe-link">
                  <div className="challenge-recipe-image">
                    {currentChallenge.recipe.image ? (
                      <img src={currentChallenge.recipe.image} alt={currentChallenge.recipe.title} />
                    ) : (
                      <div className="challenge-recipe-placeholder">🍳</div>
                    )}
                  </div>
                  <div className="challenge-recipe-info">
                    <h3>{currentChallenge.recipe.title}</h3>
                    <p>{currentChallenge.recipe.description}</p>
                    <div className="challenge-recipe-meta">
                      <span>⏱️ {currentChallenge.recipe.prepTime + currentChallenge.recipe.cookTime} min</span>
                      <span>👥 {currentChallenge.recipe.servings} servings</span>
                    </div>
                  </div>
                </Link>
              </div>
            </div>
            <div className="challenge-footer">
              <div className="challenge-dates">
                <span>📅 {new Date(currentChallenge.startDate).toLocaleDateString()} - {new Date(currentChallenge.endDate).toLocaleDateString()}</span>
              </div>
              <div className="challenge-actions">
                {currentChallenge.status === 'pending' && (
                  <button 
                    onClick={() => acceptChallenge(currentChallenge.id)}
                    className="accept-challenge-button"
                  >
                    ✅ Accept Challenge
                  </button>
                )}
                {currentChallenge.status === 'accepted' && (
                  <button 
                    onClick={() => completeChallenge(currentChallenge.id)}
                    className="complete-challenge-button"
                  >
                    🎉 Mark as Completed
                  </button>
                )}
                <button 
                  onClick={() => removeChallenge(currentChallenge.id)}
                  className="remove-challenge-button"
                >
                  🗑️ Remove
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="no-challenge-section">
          <div className="no-challenge-icon">🎯</div>
          <p>No active challenge this week</p>
          <p className="no-challenge-hint">Create a weekly challenge to get started!</p>
        </div>
      )}

      {history.length > 0 && (
        <div className="challenge-history-section">
          <h2>📜 Challenge History</h2>
          <div className="challenge-history-list">
            {history.slice(0, 10).map(challenge => (
              <div key={challenge.id} className="challenge-history-item">
                <Link to={`/recipe/${challenge.recipe.id}`} className="history-recipe-link">
                  <div className="history-recipe-image">
                    {challenge.recipe.image ? (
                      <img src={challenge.recipe.image} alt={challenge.recipe.title} />
                    ) : (
                      <div className="history-recipe-placeholder">🍳</div>
                    )}
                  </div>
                  <div className="history-recipe-info">
                    <h4>{challenge.recipe.title}</h4>
                    <span className="history-date">
                      Completed: {new Date(challenge.completedAt).toLocaleDateString()}
                    </span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default Challenges

