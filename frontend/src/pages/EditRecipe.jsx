import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import '../styles/AddRecipe.css'

function EditRecipe() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    ingredients: '',
    instructions: '',
    prepTime: '',
    cookTime: '',
    servings: '',
    difficulty: 'Easy',
    category: '',
    image: ''
  })
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [fetchError, setFetchError] = useState(null)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({}) // Track which time/serving fields have been touched
  const [validFields, setValidFields] = useState({}) // Track valid time/serving fields for visual feedback

  useEffect(() => {
    fetchRecipe()
  }, [id])

  const fetchRecipe = async () => {
    try {
      setFetching(true)
      setFetchError(null)
      const response = await fetch(`/api/recipes/${id}`)
      if (!response.ok) {
        throw new Error('Recipe not found')
      }
      const recipe = await response.json()
      
      // Convert arrays to strings for textarea inputs
      setFormData({
        title: recipe.title || '',
        description: recipe.description || '',
        ingredients: recipe.ingredients ? recipe.ingredients.join('\n') : '',
        instructions: recipe.instructions ? recipe.instructions.join('\n') : '',
        prepTime: recipe.prepTime || '',
        cookTime: recipe.cookTime || '',
        servings: recipe.servings || '',
        difficulty: recipe.difficulty || 'Easy',
        category: recipe.category || '',
        image: recipe.image || ''
      })
    } catch (err) {
      setFetchError(err.message || 'Failed to load recipe')
      console.error('Error fetching recipe:', err)
    } finally {
      setFetching(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value
    })
    // Clear field-specific error
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' })
    }
    // Clear message when user starts typing
    if (message) {
      setMessage('')
      setMessageType('')
    }
    
    // Real-time validation if field has been touched
    if (touched[name]) {
      validateField(name, value)
    }
  }

  const handleBlur = (e) => {
    const { name, value } = e.target
    setTouched({ ...touched, [name]: true })
    validateField(name, value)
  }

  const validateField = (name, value) => {
    const newErrors = { ...errors }
    const newValidFields = { ...validFields }
    let isValid = true

    const error = validateFieldValue(name, value)
    if (error) {
      newErrors[name] = error
      delete newValidFields[name]
    } else {
      newErrors[name] = ''
      if (value && value.toString().trim()) {
        newValidFields[name] = true
      } else {
        delete newValidFields[name]
      }
    }

    setErrors(newErrors)
    setValidFields(newValidFields)
  }

  const validateAllFields = () => {
    const newErrors = {}
    
    // Validate all fields
    const fieldsToValidate = ['title', 'description', 'prepTime', 'cookTime', 'servings', 'category', 'ingredients', 'instructions', 'image']
    fieldsToValidate.forEach(key => {
      const error = validateFieldValue(key, formData[key])
      if (error) {
        newErrors[key] = error
      }
    })

    setErrors(newErrors)
    
    // Update valid fields
    const newValidFields = {}
    fieldsToValidate.forEach(key => {
      if (!newErrors[key] && formData[key] && formData[key].toString().trim()) {
        newValidFields[key] = true
      }
    })
    setValidFields(newValidFields)
    
    return Object.keys(newErrors).length === 0
  }

  const validateFieldValue = (name, value) => {
    switch (name) {
      case 'title':
        if (!value.trim()) return 'Title is required'
        if (value.trim().length < 3) return 'Title must be at least 3 characters'
        if (value.trim().length > 100) return 'Title must be less than 100 characters'
        break
      case 'description':
        if (!value.trim()) return 'Description is required'
        if (value.trim().length < 10) return 'Description must be at least 10 characters'
        if (value.trim().length > 500) return 'Description must be less than 500 characters'
        break
      case 'prepTime':
        const prepTime = parseInt(value)
        if (!value || isNaN(prepTime)) return 'Prep time is required'
        if (prepTime < 1) return 'Prep time must be at least 1 minute'
        if (prepTime > 1000) return 'Prep time cannot exceed 1000 minutes'
        break
      case 'cookTime':
        const cookTime = parseInt(value)
        if (!value || isNaN(cookTime)) return 'Cook time is required'
        if (cookTime < 1) return 'Cook time must be at least 1 minute'
        if (cookTime > 1000) return 'Cook time cannot exceed 1000 minutes'
        break
      case 'servings':
        const servings = parseInt(value)
        if (!value || isNaN(servings)) return 'Servings is required'
        if (servings < 1) return 'Servings must be at least 1'
        if (servings > 100) return 'Servings cannot exceed 100'
        break
      case 'category':
        if (!value.trim()) return 'Category is required'
        if (value.trim().length < 2) return 'Category must be at least 2 characters'
        if (value.trim().length > 50) return 'Category must be less than 50 characters'
        break
      case 'ingredients':
        const ingredients = value.split('\n').filter(item => item.trim() !== '')
        if (ingredients.length === 0) return 'At least one ingredient is required'
        if (ingredients.length > 50) return 'Maximum 50 ingredients allowed'
        const longIngredient = ingredients.find(ing => ing.length > 200)
        if (longIngredient) return 'Each ingredient must be less than 200 characters'
        break
      case 'instructions':
        const instructions = value.split('\n').filter(step => step.trim() !== '')
        if (instructions.length === 0) return 'At least one instruction step is required'
        if (instructions.length < 2) return 'At least 2 instruction steps are required'
        if (instructions.length > 100) return 'Maximum 100 instruction steps allowed'
        const longInstruction = instructions.find(inst => inst.length > 500)
        if (longInstruction) return 'Each instruction step must be less than 500 characters'
        break
      case 'image':
        if (value.trim() && !/^https?:\/\/.+/.test(value.trim())) {
          return 'Please enter a valid URL starting with http:// or https://'
        }
        if (value.trim().length > 500) return 'Image URL must be less than 500 characters'
        break
    }
    return ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setMessageType('')
    setErrors({})

    // Validate form
    const isValid = validateAllFields()
    if (!isValid) {
      setMessage('Please fix the errors below before submitting')
      setMessageType('error')
      return
    }

    setLoading(true)

    const ingredients = formData.ingredients
      .split('\n')
      .filter(item => item.trim() !== '')
      .map(item => item.trim())

    const instructions = formData.instructions
      .split('\n')
      .filter(step => step.trim() !== '')
      .map(step => step.trim())

    const recipeData = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      ingredients: ingredients,
      instructions: instructions,
      prepTime: parseInt(formData.prepTime),
      cookTime: parseInt(formData.cookTime),
      servings: parseInt(formData.servings),
      difficulty: formData.difficulty,
      category: formData.category.trim(),
      image: formData.image.trim() || undefined
    }

    try {
      const token = localStorage.getItem('token')
      if (!token) {
        setMessage('Error: You must be logged in to edit recipes')
        setMessageType('error')
        setLoading(false)
        return
      }

      const response = await fetch(`/api/recipes/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token
        },
        body: JSON.stringify(recipeData)
      })

      const data = await response.json()

      if (response.ok && data.success) {
        setMessage('Recipe updated successfully! Redirecting...')
        setMessageType('success')
        
        setTimeout(() => {
          navigate(`/recipe/${id}`)
        }, 1000)
      } else {
        const errorMsg = data.error || data.message || 'Failed to update recipe'
        setMessage(`Error: ${errorMsg}`)
        setMessageType('error')
      }
    } catch (error) {
      setMessage(`Error: ${error.message || 'Failed to connect to server'}`)
      setMessageType('error')
      console.error('Error updating recipe:', error)
    } finally {
      setLoading(false)
    }
  }

  if (fetching) {
    return (
      <div className="add-recipe-page">
        <div className="loading">Loading recipe to edit...</div>
      </div>
    )
  }

  if (fetchError) {
    return (
      <div className="add-recipe-page">
        <div className="error">
          <p>Failed to Load Recipe</p>
          <p>{fetchError}</p>
          <button onClick={fetchRecipe} className="retry-button">
            🔄 Retry
          </button>
          <button onClick={() => navigate('/')} className="error-button">
            ← Back to Recipes
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="add-recipe-page">
      <h1>Edit Recipe</h1>
      
      <form onSubmit={handleSubmit} className="add-recipe-form">
        <div className="form-group">
          <label htmlFor="title">Recipe Title *</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g., Classic Spaghetti Carbonara"
            required
            disabled={loading}
            className={errors.title ? 'input-error' : ''}
          />
          {errors.title && <span className="error-text">{errors.title}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="description">Description *</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Brief description of the recipe"
            rows="3"
            required
            disabled={loading}
            className={errors.description ? 'input-error' : ''}
          />
          {errors.description && <span className="error-text">{errors.description}</span>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="prepTime">Prep Time (minutes) *</label>
            <input
              type="number"
              id="prepTime"
              name="prepTime"
              value={formData.prepTime}
              onChange={handleChange}
              min="1"
              max="1000"
              required
              disabled={loading}
              className={`${errors.prepTime ? 'input-error' : ''} ${validFields.prepTime && !errors.prepTime ? 'input-valid' : ''}`}
              onBlur={handleBlur}
            />
            {errors.prepTime && <span className="error-text">❌ {errors.prepTime}</span>}
            {validFields.prepTime && !errors.prepTime && touched.prepTime && <span className="valid-indicator">Field is valid</span>}
          </div>

          <div className="form-group">
            <label htmlFor="cookTime">Cook Time (minutes) *</label>
            <input
              type="number"
              id="cookTime"
              name="cookTime"
              value={formData.cookTime}
              onChange={handleChange}
              min="1"
              max="1000"
              required
              disabled={loading}
              className={`${errors.cookTime ? 'input-error' : ''} ${validFields.cookTime && !errors.cookTime ? 'input-valid' : ''}`}
              onBlur={handleBlur}
            />
            {errors.cookTime && <span className="error-text">❌ {errors.cookTime}</span>}
            {validFields.cookTime && !errors.cookTime && touched.cookTime && <span className="valid-indicator">Field is valid</span>}
          </div>

          <div className="form-group">
            <label htmlFor="servings">Servings *</label>
            <input
              type="number"
              id="servings"
              name="servings"
              value={formData.servings}
              onChange={handleChange}
              min="1"
              max="100"
              required
              disabled={loading}
              className={`${errors.servings ? 'input-error' : ''} ${validFields.servings && !errors.servings ? 'input-valid' : ''}`}
              onBlur={handleBlur}
            />
            {errors.servings && <span className="error-text">❌ {errors.servings}</span>}
            {validFields.servings && !errors.servings && touched.servings && <span className="valid-indicator">Field is valid</span>}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="difficulty">Difficulty *</label>
            <select
              id="difficulty"
              name="difficulty"
              value={formData.difficulty}
              onChange={handleChange}
              required
              disabled={loading}
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="category">Category *</label>
            <input
              type="text"
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              placeholder="e.g., Italian, Dessert, Healthy"
              required
              disabled={loading}
              className={errors.category ? 'input-error' : ''}
            />
            {errors.category && <span className="error-text">{errors.category}</span>}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="image">Image URL (Optional)</label>
          <input
            type="url"
            id="image"
            name="image"
            value={formData.image}
            onChange={handleChange}
            placeholder="https://example.com/image.jpg"
            disabled={loading}
            className={errors.image ? 'input-error' : ''}
          />
          {errors.image && <span className="error-text">{errors.image}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="ingredients">Ingredients * (one per line)</label>
          <textarea
            id="ingredients"
            name="ingredients"
            value={formData.ingredients}
            onChange={handleChange}
            placeholder="400g spaghetti&#10;200g pancetta&#10;4 large eggs"
            rows="6"
            required
            disabled={loading}
            className={errors.ingredients ? 'input-error' : ''}
          />
          {errors.ingredients && <span className="error-text">{errors.ingredients}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="instructions">Instructions * (one step per line)</label>
          <textarea
            id="instructions"
            name="instructions"
            value={formData.instructions}
            onChange={handleChange}
            placeholder="Cook spaghetti according to package directions&#10;Fry pancetta until crispy&#10;..."
            rows="8"
            required
            disabled={loading}
            className={errors.instructions ? 'input-error' : ''}
          />
          {errors.instructions && <span className="error-text">{errors.instructions}</span>}
        </div>

        {message && (
          <div className={`message ${messageType === 'error' ? 'error' : 'success'}`}>
            {message}
          </div>
        )}

        <div className="form-actions">
          <button 
            type="submit" 
            className="submit-button" 
            disabled={loading}
          >
            {loading ? (
              <span className="button-loading">
                <span className="spinner"></span>
                Updating Recipe...
              </span>
            ) : (
              'Update Recipe'
            )}
          </button>
          <button 
            type="button" 
            onClick={() => navigate(`/recipe/${id}`)} 
            className="cancel-button"
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

export default EditRecipe

