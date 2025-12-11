// Seasonal and Holiday Recipe Utilities

const SEASONS = {
  SPRING: { start: [3, 20], end: [6, 20], name: 'Spring' },
  SUMMER: { start: [6, 21], end: [9, 22], name: 'Summer' },
  FALL: { start: [9, 23], end: [12, 20], name: 'Fall' },
  WINTER: { start: [12, 21], end: [3, 19], name: 'Winter' }
}

const HOLIDAYS = {
  NEW_YEAR: { month: 1, day: 1, name: 'New Year\'s Day' },
  VALENTINES: { month: 2, day: 14, name: 'Valentine\'s Day' },
  EASTER: { month: 4, day: null, name: 'Easter' }, // Varies, simplified
  INDEPENDENCE: { month: 7, day: 4, name: 'Independence Day' },
  HALLOWEEN: { month: 10, day: 31, name: 'Halloween' },
  THANKSGIVING: { month: 11, day: null, name: 'Thanksgiving' }, // Varies
  CHRISTMAS: { month: 12, day: 25, name: 'Christmas' }
}

export const getCurrentSeason = () => {
  const today = new Date()
  const month = today.getMonth() + 1 // 1-12
  const day = today.getDate()
  
  for (const [seasonName, season] of Object.entries(SEASONS)) {
    const [startMonth, startDay] = season.start
    const [endMonth, endDay] = season.end
    
    if (startMonth < endMonth) {
      // Normal season (e.g., Spring: March 20 - June 20)
      if ((month > startMonth || (month === startMonth && day >= startDay)) &&
          (month < endMonth || (month === endMonth && day <= endDay))) {
        return season.name
      }
    } else {
      // Winter (spans year boundary: Dec 21 - March 19)
      if ((month > startMonth || (month === startMonth && day >= startDay)) ||
          (month < endMonth || (month === endMonth && day <= endDay))) {
        return season.name
      }
    }
  }
  
  return 'Spring' // Default fallback
}

export const getCurrentHoliday = () => {
  const today = new Date()
  const month = today.getMonth() + 1
  const day = today.getDate()
  
  for (const [holidayKey, holiday] of Object.entries(HOLIDAYS)) {
    if (holiday.month === month && holiday.day === day) {
      return holiday.name
    }
    
    // Special cases
    if (holidayKey === 'EASTER' && month === 4 && day >= 1 && day <= 30) {
      // Simplified: treat all of April as Easter season
      return holiday.name
    }
    if (holidayKey === 'THANKSGIVING' && month === 11 && day >= 20 && day <= 26) {
      // Simplified: late November
      return holiday.name
    }
  }
  
  return null
}

export const getSeasonalRecipes = (recipes) => {
  const currentSeason = getCurrentSeason()
  const seasonalKeywords = {
    'Spring': ['fresh', 'light', 'salad', 'vegetable', 'herb', 'lemon', 'asparagus'],
    'Summer': ['grill', 'barbecue', 'bbq', 'fresh', 'cold', 'ice', 'smoothie', 'salad'],
    'Fall': ['warm', 'pumpkin', 'spice', 'soup', 'apple', 'cinnamon', 'roast'],
    'Winter': ['warm', 'soup', 'stew', 'hot', 'comfort', 'holiday', 'roast', 'bake']
  }
  
  const keywords = seasonalKeywords[currentSeason] || []
  
  return recipes.filter(recipe => {
    const title = (recipe.title || '').toLowerCase()
    const description = (recipe.description || '').toLowerCase()
    const category = (recipe.category || '').toLowerCase()
    
    return keywords.some(keyword => 
      title.includes(keyword) || 
      description.includes(keyword) || 
      category.includes(keyword)
    )
  })
}

export const getHolidayRecipes = (recipes) => {
  const currentHoliday = getCurrentHoliday()
  if (!currentHoliday) return []
  
  const holidayKeywords = {
    'New Year\'s Day': ['party', 'appetizer', 'finger food', 'champagne'],
    'Valentine\'s Day': ['chocolate', 'dessert', 'romantic', 'sweet', 'cake'],
    'Easter': ['egg', 'ham', 'lamb', 'spring', 'bunny'],
    'Independence Day': ['bbq', 'grill', 'burger', 'hot dog', 'patriotic'],
    'Halloween': ['pumpkin', 'spooky', 'orange', 'sweet', 'candy'],
    'Thanksgiving': ['turkey', 'stuffing', 'cranberry', 'pumpkin', 'pie', 'thanksgiving'],
    'Christmas': ['cookie', 'gingerbread', 'holiday', 'roast', 'christmas', 'festive']
  }
  
  const keywords = holidayKeywords[currentHoliday] || []
  
  return recipes.filter(recipe => {
    const title = (recipe.title || '').toLowerCase()
    const description = (recipe.description || '').toLowerCase()
    const category = (recipe.category || '').toLowerCase()
    
    return keywords.some(keyword => 
      title.includes(keyword) || 
      description.includes(keyword) || 
      category.includes(keyword)
    )
  })
}

