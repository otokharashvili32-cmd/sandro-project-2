// Utility functions for rating system

/**
 * Get user's rating for a recipe
 * @param {number} recipeId - The recipe ID
 * @returns {number|null} - The user's rating (1-5) or null if not rated
 */
export const getUserRating = (recipeId) => {
  const ratings = JSON.parse(localStorage.getItem('recipeRatings') || '{}')
  return ratings[recipeId] || null
}

/**
 * Save user's rating for a recipe
 * @param {number} recipeId - The recipe ID
 * @param {number} rating - The rating (1-5)
 */
export const saveUserRating = (recipeId, rating) => {
  const ratings = JSON.parse(localStorage.getItem('recipeRatings') || '{}')
  ratings[recipeId] = rating
  localStorage.setItem('recipeRatings', JSON.stringify(ratings))
}

/**
 * Get all ratings for a recipe
 * @param {number} recipeId - The recipe ID
 * @returns {Array<number>} - Array of all ratings for the recipe
 */
export const getAllRatings = (recipeId) => {
  const ratings = JSON.parse(localStorage.getItem('recipeRatings') || '{}')
  // For now, we only have one rating per user, so return array with that rating
  // In the future, this could be expanded to support multiple users
  const userRating = ratings[recipeId]
  return userRating ? [userRating] : []
}

/**
 * Calculate average rating for a recipe
 * @param {number} recipeId - The recipe ID
 * @returns {number|null} - Average rating (1-5) or null if no ratings
 */
export const getAverageRating = (recipeId) => {
  const ratings = getAllRatings(recipeId)
  if (ratings.length === 0) return null
  const sum = ratings.reduce((acc, rating) => acc + rating, 0)
  return sum / ratings.length
}

/**
 * Get rating count for a recipe
 * @param {number} recipeId - The recipe ID
 * @returns {number} - Number of ratings
 */
export const getRatingCount = (recipeId) => {
  return getAllRatings(recipeId).length
}

