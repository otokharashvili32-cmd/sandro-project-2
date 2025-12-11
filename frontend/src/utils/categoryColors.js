// Category color mapping for recipe tags

export const getCategoryColor = (category) => {
  const categoryLower = (category || '').toLowerCase()
  
  const colorMap = {
    'italian': '#E63946',        // Crimson red
    'dessert': '#FFE066',        // Bright yellow
    'mexican': '#FF6B6B',        // Coral red
    'asian': '#4ECDC4',          // Mint green
    'american': '#FFB703',       // Gold
    'mediterranean': '#06AED5',  // Blue
    'indian': '#FF6B35',         // Orange-red
    'french': '#7209B7',         // Purple
    'chinese': '#F72585',        // Pink
    'japanese': '#EF476F',       // Rose
    'vegetarian': '#06FFA5',     // Green
    'vegan': '#4CAF50',          // Dark green
    'seafood': '#00B4D8',        // Cyan
    'breakfast': '#FFD60A',      // Yellow
    'lunch': '#FFB703',          // Gold
    'dinner': '#7209B7',         // Purple
    'snack': '#FB8500',          // Orange
    'soup': '#E85D04',           // Dark orange
    'salad': '#06FFA5',          // Light green
    'beverage': '#06AED5',       // Sky blue
  }
  
  return colorMap[categoryLower] || '#6A0DAD' // Default purple
}

export const getCategoryBgColor = (category) => {
  const color = getCategoryColor(category)
  // Return a lighter version with opacity for background
  return `${color}20` // Add transparency (hex 20 = ~12.5% opacity)
}

export const getCategoryBorderColor = (category) => {
  const color = getCategoryColor(category)
  return `${color}60` // Add transparency (hex 60 = ~37.5% opacity)
}

