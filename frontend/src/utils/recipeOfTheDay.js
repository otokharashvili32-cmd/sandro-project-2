// Recipe of the Day utility functions

/**
 * Get a recipe of the day based on the current date
 * Uses the date as a seed to consistently select the same recipe each day
 * @param {Array} recipes - Array of all recipes
 * @returns {Object|null} - The recipe of the day or null if no recipes
 */
export const getRecipeOfTheDay = (recipes) => {
  if (!recipes || recipes.length === 0) return null

  // Get today's date as a seed (YYYY-MM-DD format for consistent daily selection)
  const today = new Date()
  const year = today.getFullYear()
  const month = today.getMonth() + 1 // getMonth() returns 0-11, so add 1
  const day = today.getDate()
  const dateString = `${year}-${month}-${day}`
  
  // Simple hash function to convert date string to a number
  let hash = 0
  for (let i = 0; i < dateString.length; i++) {
    const char = dateString.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32-bit integer
  }
  
  // Use absolute value and modulo to get index
  const index = Math.abs(hash) % recipes.length
  return recipes[index]
}

/**
 * Check if a recipe is the recipe of the day
 * @param {Object} recipe - Recipe object
 * @param {Array} recipes - Array of all recipes
 * @returns {boolean} - True if recipe is recipe of the day
 */
export const isRecipeOfTheDay = (recipe, recipes) => {
  if (!recipe || !recipes) return false
  const recipeOfTheDay = getRecipeOfTheDay(recipes)
  return recipeOfTheDay && recipeOfTheDay.id === recipe.id
}

