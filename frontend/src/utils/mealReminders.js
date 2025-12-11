// Meal Reminder Utilities

export const checkMealReminders = () => {
  const mealPlan = JSON.parse(localStorage.getItem('mealPlan') || '{}')
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  const MEALS = ['Breakfast', 'Lunch', 'Dinner']
  const today = new Date()
  const dayOfWeek = DAYS[today.getDay() === 0 ? 6 : today.getDay() - 1] // Convert Sunday (0) to index 6
  const currentHour = today.getHours()
  
  const reminders = []
  
  // Determine which meal should be reminded based on current time
  let mealToCheck = null
  if (currentHour >= 7 && currentHour < 11) {
    mealToCheck = 'Breakfast'
  } else if (currentHour >= 11 && currentHour < 15) {
    mealToCheck = 'Lunch'
  } else if (currentHour >= 15 && currentHour < 21) {
    mealToCheck = 'Dinner'
  }
  
  if (mealToCheck) {
    const key = `${dayOfWeek}-${mealToCheck}`
    const plannedMeal = mealPlan[key]
    
    if (plannedMeal) {
      // Check if we've already shown this reminder today
      const lastReminderKey = `lastReminder_${key}_${today.toDateString()}`
      const lastReminder = localStorage.getItem(lastReminderKey)
      
      if (!lastReminder) {
        reminders.push({
          day: dayOfWeek,
          meal: mealToCheck,
          recipe: plannedMeal,
          message: `You have ${plannedMeal.title} planned for ${mealToCheck} today!`
        })
        // Mark reminder as shown
        localStorage.setItem(lastReminderKey, 'true')
      }
    }
  }
  
  return reminders
}

export const getUpcomingMeals = () => {
  const mealPlan = JSON.parse(localStorage.getItem('mealPlan') || '{}')
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  const MEALS = ['Breakfast', 'Lunch', 'Dinner']
  const today = new Date()
  const currentDayIndex = today.getDay() === 0 ? 6 : today.getDay() - 1
  
  const upcoming = []
  
  // Check today and next 3 days
  for (let i = 0; i < 4; i++) {
    const dayIndex = (currentDayIndex + i) % 7
    const day = DAYS[dayIndex]
    const isToday = i === 0
    
    MEALS.forEach(meal => {
      const key = `${day}-${meal}`
      const plannedMeal = mealPlan[key]
      
      if (plannedMeal) {
        upcoming.push({
          day,
          meal,
          recipe: plannedMeal,
          isToday,
          daysAway: i
        })
      }
    })
  }
  
  return upcoming
}

