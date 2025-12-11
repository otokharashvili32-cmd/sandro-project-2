import { useState } from 'react'
import { Link } from 'react-router-dom'
import '../styles/CookingMoodSelector.css'

function CookingMoodSelector({ onMoodSelect, selectedMood }) {
  const moods = [
    {
      id: 'quick-easy',
      name: 'Quick & Easy',
      icon: '⚡',
      description: 'Fast recipes under 30 minutes',
      filter: (recipe) => (recipe.prepTime + recipe.cookTime) <= 30
    },
    {
      id: 'indulgent',
      name: 'Indulgent',
      icon: '🍰',
      description: 'Rich, decadent treats',
      filter: (recipe) => {
        const category = recipe.category?.toLowerCase() || ''
        const title = recipe.title?.toLowerCase() || ''
        const description = recipe.description?.toLowerCase() || ''
        return category.includes('dessert') || 
               category.includes('sweet') ||
               title.includes('chocolate') ||
               title.includes('cake') ||
               title.includes('brownie') ||
               title.includes('cookie') ||
               description.includes('decadent') ||
               description.includes('rich')
      }
    },
    {
      id: 'healthy',
      name: 'Healthy',
      icon: '🥗',
      description: 'Nutritious and wholesome',
      filter: (recipe) => {
        const category = recipe.category?.toLowerCase() || ''
        const title = recipe.title?.toLowerCase() || ''
        const description = recipe.description?.toLowerCase() || ''
        return category.includes('salad') ||
               category.includes('healthy') ||
               category.includes('vegetarian') ||
               category.includes('vegan') ||
               title.includes('salad') ||
               description.includes('healthy') ||
               description.includes('nutritious') ||
               description.includes('light')
      }
    },
    {
      id: 'comfort',
      name: 'Comfort Food',
      icon: '🍲',
      description: 'Warm, hearty, and satisfying',
      filter: (recipe) => {
        const category = recipe.category?.toLowerCase() || ''
        const title = recipe.title?.toLowerCase() || ''
        const description = recipe.description?.toLowerCase() || ''
        return category.includes('soup') ||
               category.includes('stew') ||
               title.includes('soup') ||
               title.includes('stew') ||
               title.includes('pasta') ||
               description.includes('comfort') ||
               description.includes('hearty') ||
               description.includes('warm')
      }
    },
    {
      id: 'light',
      name: 'Light & Fresh',
      icon: '🥙',
      description: 'Fresh and refreshing',
      filter: (recipe) => {
        const category = recipe.category?.toLowerCase() || ''
        const title = recipe.title?.toLowerCase() || ''
        const description = recipe.description?.toLowerCase() || ''
        return category.includes('salad') ||
               category.includes('fresh') ||
               title.includes('salad') ||
               description.includes('fresh') ||
               description.includes('refreshing') ||
               description.includes('light')
      }
    },
    {
      id: 'adventurous',
      name: 'Adventurous',
      icon: '🌶️',
      description: 'Try something new',
      filter: (recipe) => recipe.difficulty === 'Hard' || recipe.difficulty === 'Medium'
    }
  ]

  return (
    <div className="cooking-mood-selector">
      <h3 className="mood-selector-title">Choose Your Cooking Mood</h3>
      <div className="mood-grid">
        {moods.map((mood) => (
          <button
            key={mood.id}
            onClick={() => onMoodSelect(mood)}
            className={`mood-button ${selectedMood?.id === mood.id ? 'selected' : ''}`}
            title={mood.description}
          >
            <span className="mood-icon">{mood.icon}</span>
            <span className="mood-name">{mood.name}</span>
          </button>
        ))}
      </div>
      {selectedMood && (
        <button
          onClick={() => onMoodSelect(null)}
          className="clear-mood-button"
        >
          Clear Selection
        </button>
      )}
    </div>
  )
}

export default CookingMoodSelector

