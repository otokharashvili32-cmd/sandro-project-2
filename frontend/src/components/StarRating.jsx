import { useState } from 'react'
import '../styles/StarRating.css'

function StarRating({ rating, onRatingChange, readonly = false, size = 'medium' }) {
  const [hoverRating, setHoverRating] = useState(0)

  const handleStarClick = (value) => {
    if (!readonly && onRatingChange) {
      onRatingChange(value)
    }
  }

  const handleStarHover = (value) => {
    if (!readonly) {
      setHoverRating(value)
    }
  }

  const handleMouseLeave = () => {
    if (!readonly) {
      setHoverRating(0)
    }
  }

  const displayRating = hoverRating || rating || 0

  return (
    <div 
      className={`star-rating star-rating-${size} ${readonly ? 'readonly' : 'interactive'}`}
      onMouseLeave={handleMouseLeave}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`star ${displayRating >= star ? 'filled' : 'empty'}`}
          onClick={() => handleStarClick(star)}
          onMouseEnter={() => handleStarHover(star)}
        >
          ⭐
        </span>
      ))}
      {!readonly && rating && (
        <span className="rating-text">({rating}/5)</span>
      )}
      {readonly && rating > 0 && (
        <span className="rating-text">({rating.toFixed(1)})</span>
      )}
    </div>
  )
}

export default StarRating

