// Nutritional Information Calculator

// Basic nutritional data per 100g of common ingredients
const INGREDIENT_NUTRITION = {
  'chicken': { calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  'beef': { calories: 250, protein: 26, carbs: 0, fat: 17 },
  'pork': { calories: 242, protein: 27, carbs: 0, fat: 14 },
  'fish': { calories: 206, protein: 22, carbs: 0, fat: 12 },
  'salmon': { calories: 208, protein: 20, carbs: 0, fat: 13 },
  'egg': { calories: 155, protein: 13, carbs: 1.1, fat: 11 },
  'tomato': { calories: 18, protein: 0.9, carbs: 3.9, fat: 0.2 },
  'onion': { calories: 40, protein: 1.1, carbs: 9.3, fat: 0.1 },
  'garlic': { calories: 149, protein: 6.4, carbs: 33, fat: 0.5 },
  'potato': { calories: 77, protein: 2, carbs: 17, fat: 0.1 },
  'carrot': { calories: 41, protein: 0.9, carbs: 10, fat: 0.2 },
  'broccoli': { calories: 34, protein: 2.8, carbs: 7, fat: 0.4 },
  'spinach': { calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4 },
  'pasta': { calories: 131, protein: 5, carbs: 25, fat: 1.1 },
  'rice': { calories: 130, protein: 2.7, carbs: 28, fat: 0.3 },
  'bread': { calories: 265, protein: 9, carbs: 49, fat: 3.2 },
  'cheese': { calories: 402, protein: 25, carbs: 1.3, fat: 33 },
  'milk': { calories: 42, protein: 3.4, carbs: 5, fat: 1 },
  'butter': { calories: 717, protein: 0.9, carbs: 0.1, fat: 81 },
  'olive oil': { calories: 884, protein: 0, carbs: 0, fat: 100 },
  'sugar': { calories: 387, protein: 0, carbs: 100, fat: 0 },
  'flour': { calories: 364, protein: 10, carbs: 76, fat: 1 },
  'chocolate': { calories: 546, protein: 4.9, carbs: 45.9, fat: 31.3 }
}

// Extract ingredient name and amount from ingredient string
const parseIngredient = (ingredientStr) => {
  const lower = ingredientStr.toLowerCase()
  
  // Try to find matching ingredient
  for (const [key, value] of Object.entries(INGREDIENT_NUTRITION)) {
    if (lower.includes(key)) {
      // Try to extract amount (look for numbers and units)
      const amountMatch = lower.match(/(\d+\.?\d*)\s*(g|kg|oz|lb|ml|l|cup|cups|tbsp|tsp|tablespoon|teaspoon)/i)
      let amount = 100 // Default to 100g
      
      if (amountMatch) {
        const number = parseFloat(amountMatch[1])
        const unit = amountMatch[2].toLowerCase()
        
        // Convert to grams
        if (unit.includes('kg')) amount = number * 1000
        else if (unit.includes('lb')) amount = number * 453.6
        else if (unit.includes('oz')) amount = number * 28.35
        else if (unit.includes('cup')) amount = number * 240 // Approximate
        else if (unit.includes('tbsp') || unit.includes('tablespoon')) amount = number * 15
        else if (unit.includes('tsp') || unit.includes('teaspoon')) amount = number * 5
        else if (unit.includes('l')) amount = number * 1000
        else if (unit.includes('ml')) amount = number
        else if (unit.includes('g')) amount = number
      } else {
        // Check for common patterns like "2 eggs", "3 tomatoes"
        const simpleMatch = lower.match(/(\d+)\s+(egg|tomato|onion|potato|carrot)/i)
        if (simpleMatch) {
          const number = parseFloat(simpleMatch[1])
          const item = simpleMatch[2].toLowerCase()
          if (item === 'egg') amount = number * 50 // Average egg weight
          else if (item === 'tomato') amount = number * 150
          else if (item === 'onion') amount = number * 110
          else if (item === 'potato') amount = number * 150
          else if (item === 'carrot') amount = number * 60
        }
      }
      
      return {
        name: key,
        amount: amount,
        nutrition: value
      }
    }
  }
  
  return null
}

export const calculateRecipeNutrition = (recipe) => {
  if (!recipe || !recipe.ingredients || !Array.isArray(recipe.ingredients)) {
    return null
  }
  
  let totalCalories = 0
  let totalProtein = 0
  let totalCarbs = 0
  let totalFat = 0
  
  recipe.ingredients.forEach(ingredient => {
    const parsed = parseIngredient(ingredient)
    if (parsed && parsed.nutrition) {
      const multiplier = parsed.amount / 100 // Convert to per 100g ratio
      totalCalories += parsed.nutrition.calories * multiplier
      totalProtein += parsed.nutrition.protein * multiplier
      totalCarbs += parsed.nutrition.carbs * multiplier
      totalFat += parsed.nutrition.fat * multiplier
    }
  })
  
  const servings = recipe.servings || 1
  const perServing = {
    calories: Math.round(totalCalories / servings),
    protein: Math.round((totalProtein / servings) * 10) / 10,
    carbs: Math.round((totalCarbs / servings) * 10) / 10,
    fat: Math.round((totalFat / servings) * 10) / 10
  }
  
  return {
    total: {
      calories: Math.round(totalCalories),
      protein: Math.round(totalProtein * 10) / 10,
      carbs: Math.round(totalCarbs * 10) / 10,
      fat: Math.round(totalFat * 10) / 10
    },
    perServing,
    servings
  }
}

