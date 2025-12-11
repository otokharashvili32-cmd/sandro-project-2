import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/RecipesList.css'

function RandomRecipe() {
  const navigate = useNavigate()

  useEffect(() => {
    const fetchRandomRecipe = async () => {
      try {
        const response = await fetch('/api/recipes')
        if (!response.ok) {
          throw new Error('Failed to fetch recipes')
        }
        const recipes = await response.json()
        
        if (recipes.length === 0) {
          navigate('/')
          return
        }
        
        const randomIndex = Math.floor(Math.random() * recipes.length)
        const randomRecipe = recipes[randomIndex]
        navigate(`/recipe/${randomRecipe.id}`, { replace: true })
      } catch (error) {
        console.error('Error fetching random recipe:', error)
        navigate('/')
      }
    }

    fetchRandomRecipe()
  }, [navigate])

  return (
    <div className="recipes-list-page">
      <div className="loading">Finding a surprise recipe for you... 🎲</div>
    </div>
  )
}

export default RandomRecipe

