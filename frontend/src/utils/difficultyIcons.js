// Utility to get emoji/icons for recipe difficulty

export const getDifficultyIcon = (difficulty) => {
  const difficultyLower = (difficulty || '').toLowerCase()
  
  switch (difficultyLower) {
    case 'easy':
      return '😊'
    case 'medium':
      return '😎'
    case 'hard':
      return '🔥'
    default:
      return '⭐'
  }
}

export const getDifficultyStars = (difficulty) => {
  const difficultyLower = (difficulty || '').toLowerCase()
  
  switch (difficultyLower) {
    case 'easy':
      return '⭐'
    case 'medium':
      return '⭐⭐'
    case 'hard':
      return '⭐⭐⭐'
    default:
      return '⭐'
  }
}

export const getDifficultyDisplay = (difficulty, useStars = false) => {
  if (useStars) {
    return getDifficultyStars(difficulty)
  }
  return getDifficultyIcon(difficulty)
}

