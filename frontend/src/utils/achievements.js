// Achievement System Utilities

export const BADGES = {
  FIRST_RECIPE: {
    id: 'first-recipe',
    name: 'First Recipe',
    icon: '👁️',
    description: 'Viewed your first recipe',
    condition: (stats) => stats.recipesViewed >= 1
  },
  EXPLORER: {
    id: 'explorer',
    name: 'Explorer',
    icon: '🔍',
    description: 'Viewed 5 recipes',
    condition: (stats) => stats.recipesViewed >= 5
  },
  MASTER_CHEF: {
    id: 'master-chef',
    name: 'Master Chef',
    icon: '👨‍🍳',
    description: 'Favorited 10 recipes',
    condition: (stats) => stats.recipesFavorited >= 10
  },
  DESSERT_LOVER: {
    id: 'dessert-lover',
    name: 'Dessert Lover',
    icon: '🍰',
    description: 'Favorited a dessert recipe',
    condition: (stats) => stats.dessertsFavorited >= 1
  },
  SPEED_COOK: {
    id: 'speed-cook',
    name: 'Speed Cook',
    icon: '⚡',
    description: 'Viewed a recipe under 15 minutes',
    condition: (stats) => stats.fastRecipesViewed >= 1
  },
  RECIPE_CREATOR: {
    id: 'recipe-creator',
    name: 'Recipe Creator',
    icon: '✍️',
    description: 'Created your first recipe',
    condition: (stats) => stats.recipesCreated >= 1
  },
  COMMENTER: {
    id: 'commenter',
    name: 'Commenter',
    icon: '💬',
    description: 'Left your first comment',
    condition: (stats) => stats.commentsMade >= 1
  },
  SOCIAL_BUTTERFLY: {
    id: 'social-butterfly',
    name: 'Social Butterfly',
    icon: '🦋',
    description: 'Shared 5 recipes',
    condition: (stats) => stats.recipesShared >= 5
  }
}

export const trackRecipeView = (recipeId) => {
  const stats = getUserStats()
  const viewedRecipes = stats.viewedRecipes || []
  
  if (!viewedRecipes.includes(recipeId)) {
    viewedRecipes.push(recipeId)
    stats.recipesViewed = viewedRecipes.length
    stats.viewedRecipes = viewedRecipes
    saveUserStats(stats)
    checkAndAwardBadges(stats)
  }
  
  // Check if it's a fast recipe
  fetch(`/api/recipes/${recipeId}`)
    .then(res => res.json())
    .then(recipe => {
      if (recipe && (recipe.prepTime + recipe.cookTime) < 15) {
        if (!stats.fastRecipesViewed || stats.fastRecipesViewed === 0) {
          stats.fastRecipesViewed = 1
          saveUserStats(stats)
          checkAndAwardBadges(stats)
        }
      }
    })
    .catch(() => {})
}

export const trackRecipeFavorite = (recipeId) => {
  const stats = getUserStats()
  const favoritedRecipes = stats.favoritedRecipes || []
  
  if (!favoritedRecipes.includes(recipeId)) {
    favoritedRecipes.push(recipeId)
    stats.recipesFavorited = favoritedRecipes.length
    stats.favoritedRecipes = favoritedRecipes
    saveUserStats(stats)
    
    // Check if it's a dessert
    fetch(`/api/recipes/${recipeId}`)
      .then(res => res.json())
      .then(recipe => {
        if (recipe && recipe.category?.toLowerCase().includes('dessert')) {
          stats.dessertsFavorited = (stats.dessertsFavorited || 0) + 1
          saveUserStats(stats)
        }
        checkAndAwardBadges(stats)
      })
      .catch(() => {
        checkAndAwardBadges(stats)
      })
  }
}

export const trackRecipeCreate = () => {
  const stats = getUserStats()
  stats.recipesCreated = (stats.recipesCreated || 0) + 1
  saveUserStats(stats)
  checkAndAwardBadges(stats)
}

export const trackComment = () => {
  const stats = getUserStats()
  stats.commentsMade = (stats.commentsMade || 0) + 1
  saveUserStats(stats)
  checkAndAwardBadges(stats)
}

export const trackShare = () => {
  const stats = getUserStats()
  stats.recipesShared = (stats.recipesShared || 0) + 1
  saveUserStats(stats)
  checkAndAwardBadges(stats)
}

export const getUserStats = () => {
  return JSON.parse(localStorage.getItem('userStats') || '{}')
}

export const saveUserStats = (stats) => {
  localStorage.setItem('userStats', JSON.stringify(stats))
}

export const getEarnedBadges = () => {
  const earned = JSON.parse(localStorage.getItem('earnedBadges') || '[]')
  return earned
}

export const awardBadge = (badgeId) => {
  const earned = getEarnedBadges()
  if (!earned.includes(badgeId)) {
    earned.push(badgeId)
    localStorage.setItem('earnedBadges', JSON.stringify(earned))
    localStorage.setItem(`badgeNotification_${badgeId}`, 'true')
    return true // New badge earned
  }
  return false
}

export const checkAndAwardBadges = (stats) => {
  const newBadges = []
  
  Object.values(BADGES).forEach(badge => {
    if (!getEarnedBadges().includes(badge.id) && badge.condition(stats)) {
      if (awardBadge(badge.id)) {
        newBadges.push(badge)
      }
    }
  })
  
  return newBadges
}

export const getPendingNotifications = () => {
  const earned = getEarnedBadges()
  const notifications = []
  
  earned.forEach(badgeId => {
    const notificationKey = `badgeNotification_${badgeId}`
    if (localStorage.getItem(notificationKey) === 'true') {
      const badge = Object.values(BADGES).find(b => b.id === badgeId)
      if (badge) {
        notifications.push(badge)
        localStorage.removeItem(notificationKey) // Mark as shown
      }
    }
  })
  
  return notifications
}

