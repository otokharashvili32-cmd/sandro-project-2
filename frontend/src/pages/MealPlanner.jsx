import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { checkMealReminders, getUpcomingMeals } from '../utils/mealReminders'
import '../styles/MealPlanner.css'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const MEALS = ['Breakfast', 'Lunch', 'Dinner']

function MealPlanner() {
  const [recipes, setRecipes] = useState([])
  const [mealPlan, setMealPlan] = useState({})
  const [loading, setLoading] = useState(true)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [showRecipePicker, setShowRecipePicker] = useState(false)
  const [reminders, setReminders] = useState([])
  const [upcomingMeals, setUpcomingMeals] = useState([])
  const [showReminderNotification, setShowReminderNotification] = useState(false)

  useEffect(() => {
    fetchRecipes()
    loadMealPlan()
    checkReminders()
    loadUpcomingMeals()
    
    // Check for reminders every minute
    const reminderInterval = setInterval(() => {
      checkReminders()
      loadUpcomingMeals()
    }, 60000)
    
    // Check on page focus
    const handleFocus = () => {
      checkReminders()
      loadUpcomingMeals()
    }
    window.addEventListener('focus', handleFocus)
    
    return () => {
      clearInterval(reminderInterval)
      window.removeEventListener('focus', handleFocus)
    }
  }, [])

  useEffect(() => {
    saveMealPlan()
    loadUpcomingMeals()
  }, [mealPlan])
  
  const checkReminders = () => {
    const newReminders = checkMealReminders()
    if (newReminders.length > 0) {
      setReminders(newReminders)
      setShowReminderNotification(true)
      
      // Show browser notification if permitted
      if ('Notification' in window && Notification.permission === 'granted') {
        newReminders.forEach(reminder => {
          new Notification(`🍽️ Meal Reminder`, {
            body: reminder.message,
            icon: '/favicon.ico'
          })
        })
      } else if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission()
      }
    }
  }
  
  const loadUpcomingMeals = () => {
    const upcoming = getUpcomingMeals()
    setUpcomingMeals(upcoming)
  }
  
  const requestNotificationPermission = () => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          alert('Notifications enabled! You\'ll now get reminders for planned meals.')
        }
      })
    }
  }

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

  const loadMealPlan = () => {
    const saved = JSON.parse(localStorage.getItem('mealPlan') || '{}')
    setMealPlan(saved)
  }

  const saveMealPlan = () => {
    localStorage.setItem('mealPlan', JSON.stringify(mealPlan))
  }

  const getSlotKey = (day, meal) => `${day}-${meal}`

  const handleSlotClick = (day, meal) => {
    setSelectedSlot({ day, meal })
    setShowRecipePicker(true)
  }

  const handleRecipeSelect = (recipe) => {
    if (selectedSlot) {
      const key = getSlotKey(selectedSlot.day, selectedSlot.meal)
      setMealPlan({
        ...mealPlan,
        [key]: recipe
      })
      setShowRecipePicker(false)
      setSelectedSlot(null)
    }
  }

  const handleClearSlot = (day, meal, e) => {
    e.stopPropagation()
    const key = getSlotKey(day, meal)
    const newMealPlan = { ...mealPlan }
    delete newMealPlan[key]
    setMealPlan(newMealPlan)
  }

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear the entire meal plan?')) {
      setMealPlan({})
    }
  }

  const getRecipeForSlot = (day, meal) => {
    const key = getSlotKey(day, meal)
    return mealPlan[key] || null
  }

  if (loading) {
    return (
      <div className="meal-planner-page">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading recipes...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="meal-planner-page">
      <div className="meal-planner-header">
        <h1>📅 Meal Planner</h1>
        <p className="planner-subtitle">Plan your meals for the week</p>
        <button onClick={handleClearAll} className="clear-all-button">
          🗑️ Clear All
        </button>
      </div>

      <div className="meal-planner-table">
        <div className="meal-planner-row header-row">
          <div className="day-column header-cell">Day</div>
          {MEALS.map(meal => (
            <div key={meal} className="meal-column header-cell">{meal}</div>
          ))}
        </div>

        {DAYS.map(day => (
          <div key={day} className="meal-planner-row">
            <div className="day-column">{day}</div>
            {MEALS.map(meal => {
              const recipe = getRecipeForSlot(day, meal)
              return (
                <div
                  key={meal}
                  className={`meal-slot ${recipe ? 'has-recipe' : ''}`}
                  onClick={() => handleSlotClick(day, meal)}
                >
                  {recipe ? (
                    <div className="meal-slot-content">
                      <button
                        className="remove-meal-button"
                        onClick={(e) => handleClearSlot(day, meal, e)}
                        title="Remove"
                      >
                        ×
                      </button>
                      <Link 
                        to={`/recipe/${recipe.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="meal-recipe-link"
                      >
                        <div className="meal-recipe-image">
                          {recipe.image ? (
                            <img src={recipe.image} alt={recipe.title} />
                          ) : (
                            <div className="meal-recipe-placeholder">🍳</div>
                          )}
                        </div>
                        <h4 className="meal-recipe-title">{recipe.title}</h4>
                        <div className="meal-recipe-meta">
                          <span>⏱️ {recipe.prepTime + recipe.cookTime} min</span>
                          <span>👥 {recipe.servings}</span>
                        </div>
                      </Link>
                    </div>
                  ) : (
                    <div className="meal-slot-empty">
                      <span className="add-meal-icon">+</span>
                      <span className="add-meal-text">Add Recipe</span>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        ))}
      </div>

      {showRecipePicker && (
        <div className="recipe-picker-modal" onClick={() => setShowRecipePicker(false)}>
          <div className="recipe-picker-content" onClick={(e) => e.stopPropagation()}>
            <div className="recipe-picker-header">
              <h2>Select Recipe for {selectedSlot?.day} - {selectedSlot?.meal}</h2>
              <button 
                className="close-picker-button"
                onClick={() => setShowRecipePicker(false)}
              >
                ×
              </button>
            </div>
            <div className="recipe-picker-list">
              {recipes.map(recipe => (
                <div
                  key={recipe.id}
                  className="recipe-picker-item"
                  onClick={() => handleRecipeSelect(recipe)}
                >
                  <div className="picker-recipe-image">
                    {recipe.image ? (
                      <img src={recipe.image} alt={recipe.title} />
                    ) : (
                      <div className="picker-recipe-placeholder">🍳</div>
                    )}
                  </div>
                  <div className="picker-recipe-info">
                    <h3>{recipe.title}</h3>
                    <p>{recipe.description}</p>
                    <div className="picker-recipe-meta">
                      <span>⏱️ {recipe.prepTime + recipe.cookTime} min</span>
                      <span>👥 {recipe.servings} servings</span>
                      <span>{recipe.category}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MealPlanner

