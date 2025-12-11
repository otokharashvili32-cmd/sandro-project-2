import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import '../styles/HoverPreview.css'

function HoverPreview({ recipe, children }) {
  const [showPreview, setShowPreview] = useState(false)
  const [position, setPosition] = useState({ top: 0, left: 0 })
  const timeoutRef = useRef(null)
  const previewRef = useRef(null)
  const triggerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const handleMouseEnter = (e) => {
    // Small delay before showing preview
    timeoutRef.current = setTimeout(() => {
      const rect = triggerRef.current?.getBoundingClientRect() || e.currentTarget?.getBoundingClientRect()
      if (!rect) return

      const scrollY = window.scrollY || window.pageYOffset
      const scrollX = window.scrollX || window.pageXOffset
      
      let top = rect.bottom + scrollY + 10
      let left = rect.left + scrollX

      // Adjust position to avoid viewport edges
      const previewWidth = 300
      const previewHeight = 250
      const viewportWidth = window.innerWidth
      const viewportHeight = window.innerHeight

      // Adjust horizontal position
      if (left + previewWidth > viewportWidth + scrollX) {
        left = viewportWidth + scrollX - previewWidth - 20
      }
      if (left < scrollX) {
        left = scrollX + 20
      }

      // Adjust vertical position
      if (top + previewHeight > viewportHeight + scrollY) {
        top = rect.top + scrollY - previewHeight - 10
      }

      setPosition({ top, left })
      setShowPreview(true)
    }, 300) // 300ms delay
  }

  const handleMouseLeave = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    setShowPreview(false)
  }

  if (!recipe) return children

  return (
    <>
      <div
        ref={triggerRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="hover-preview-trigger"
      >
        {children}
      </div>
      {showPreview && (
        <div
          ref={previewRef}
          className="hover-preview"
          style={{
            top: `${position.top}px`,
            left: `${position.left}px`,
          }}
          onMouseEnter={() => setShowPreview(true)}
          onMouseLeave={handleMouseLeave}
        >
          <Link to={`/recipe/${recipe.id}`} className="hover-preview-link">
            <div className="hover-preview-image">
              {recipe.image ? (
                <img src={recipe.image} alt={recipe.title} />
              ) : (
                <div className="hover-preview-placeholder">
                  <span>🍳</span>
                </div>
              )}
            </div>
            <div className="hover-preview-content">
              <h3>{recipe.title}</h3>
              <div className="hover-preview-stats">
                <span>⏱️ {recipe.prepTime + recipe.cookTime} min</span>
                <span>👥 {recipe.servings}</span>
                <span title={recipe.difficulty}>{recipe.difficulty}</span>
              </div>
              <p className="hover-preview-description">{recipe.description}</p>
            </div>
          </Link>
        </div>
      )}
    </>
  )
}

export default HoverPreview

