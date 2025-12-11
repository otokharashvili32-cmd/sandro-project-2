import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/AdminPanel.css'

function AdminPanel() {
  const navigate = useNavigate()
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [uploadingImage, setUploadingImage] = useState(null)
  const [editingImage, setEditingImage] = useState(null)
  const [newImageUrl, setNewImageUrl] = useState('')

  useEffect(() => {
    checkAdminAndLoadRecipes()
  }, [])

  const checkAdminAndLoadRecipes = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        navigate('/login')
        return
      }

      // Check if user is admin
      const checkResponse = await fetch('/api/admin/check', {
        headers: { 'Authorization': token }
      })

      const checkData = await checkResponse.json()
      if (!checkData.isAdmin) {
        alert('Access denied. Admin privileges required.')
        navigate('/')
        return
      }

      // Load recipes
      const recipesResponse = await fetch('/api/admin/recipes', {
        headers: { 'Authorization': token }
      })

      if (!recipesResponse.ok) {
        throw new Error('Failed to load recipes')
      }

      const data = await recipesResponse.json()
      setRecipes(data.recipes)
    } catch (err) {
      setError(err.message)
      console.error('Error loading admin panel:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleImageUpload = async (e, recipeId) => {
    const file = e.target.files[0]
    if (!file) return

    setUploadingImage(recipeId)

    try {
      const formData = new FormData()
      formData.append('image', file)

      const token = localStorage.getItem('token')
      const uploadResponse = await fetch('/api/upload-image', {
        method: 'POST',
        headers: { 'Authorization': token },
        body: formData
      })

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload image')
      }

      const uploadData = await uploadResponse.json()

      // Update recipe with new image
      await updateRecipeImage(recipeId, uploadData.imageUrl)
    } catch (err) {
      alert(`Error uploading image: ${err.message}`)
      console.error('Error uploading image:', err)
    } finally {
      setUploadingImage(null)
      e.target.value = '' // Reset file input
    }
  }

  const handleImageUrlSubmit = async (recipeId) => {
    if (!newImageUrl.trim()) {
      alert('Please enter an image URL')
      return
    }

    try {
      await updateRecipeImage(recipeId, newImageUrl.trim())
      setEditingImage(null)
      setNewImageUrl('')
    } catch (err) {
      alert(`Error updating image: ${err.message}`)
      console.error('Error updating image:', err)
    }
  }

  const updateRecipeImage = async (recipeId, imageUrl) => {
    const token = localStorage.getItem('token')
    const response = await fetch(`/api/admin/recipes/${recipeId}/image`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token
      },
      body: JSON.stringify({ imageUrl })
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || 'Failed to update recipe image')
    }

    const data = await response.json()
    
    // Update local state
    setRecipes(prevRecipes =>
      prevRecipes.map(recipe =>
        recipe.id === recipeId ? { ...recipe, image: imageUrl } : recipe
      )
    )

    alert('Recipe image updated successfully!')
    return data
  }

  if (loading) {
    return (
      <div className="admin-panel-page">
        <div className="loading">Loading admin panel...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="admin-panel-page">
        <div className="error">
          <p>Error: {error}</p>
          <button onClick={() => navigate('/')} className="error-button">
            ← Back to Home
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-panel-page page-enter">
      <div className="admin-header">
        <h1>🔐 Admin Panel</h1>
        <p>Manage recipe images for hardcoded recipes only</p>
        <button onClick={() => navigate('/')} className="back-button">
          ← Back to Home
        </button>
      </div>

      <div className="admin-info">
        <p>⚠️ <strong>Note:</strong> You can only modify images for hardcoded recipes (the ones that come with the website). User-submitted recipes cannot be modified.</p>
      </div>

      <div className="recipes-grid-admin">
        {recipes.map((recipe) => (
          <div key={recipe.id} className="recipe-card-admin">
            <div className="recipe-image-container">
              {recipe.image ? (
                <img src={recipe.image} alt={recipe.title} className="recipe-image" />
              ) : (
                <div className="recipe-image-placeholder">
                  <span>No Image</span>
                </div>
              )}
            </div>

            <div className="recipe-info-admin">
              <h3>{recipe.title}</h3>
              <p className="recipe-description">{recipe.description}</p>
              <div className="recipe-meta-admin">
                <span>📁 {recipe.category}</span>
                <span>⏱️ {recipe.prepTime + recipe.cookTime} min</span>
              </div>
            </div>

            <div className="recipe-actions-admin">
              {editingImage === recipe.id ? (
                <div className="image-url-input">
                  <input
                    type="url"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="Enter image URL"
                    className="url-input"
                  />
                  <div className="url-input-actions">
                    <button
                      onClick={() => handleImageUrlSubmit(recipe.id)}
                      className="btn-save"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setEditingImage(null)
                        setNewImageUrl('')
                      }}
                      className="btn-cancel"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <label className="upload-button">
                    {uploadingImage === recipe.id ? 'Uploading...' : '📤 Upload Image'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, recipe.id)}
                      disabled={uploadingImage === recipe.id}
                      style={{ display: 'none' }}
                    />
                  </label>
                  <button
                    onClick={() => setEditingImage(recipe.id)}
                    className="edit-url-button"
                  >
                    🔗 Enter URL
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default AdminPanel

