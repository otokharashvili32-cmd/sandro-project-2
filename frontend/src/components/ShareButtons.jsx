import { useState } from 'react'
import '../styles/ShareButtons.css'

function ShareButtons({ recipe }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const shareUrl = `${window.location.origin}/recipe/${recipe.id}`
  const shareText = `Check out this recipe: ${recipe.title}! 🍳`

  const handleShare = (platform) => {
    const encodedUrl = encodeURIComponent(shareUrl)
    const encodedText = encodeURIComponent(shareText)
    
    let shareLink = ''
    
    switch (platform) {
      case 'facebook':
        shareLink = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`
        break
      case 'x':
        shareLink = `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`
        break
      case 'whatsapp':
        shareLink = `https://wa.me/?text=${encodedText}%20${encodedUrl}`
        break
      case 'copy':
        navigator.clipboard.writeText(shareUrl)
        // Could show a toast notification here
        alert('Recipe link copied to clipboard!')
        return
      default:
        return
    }
    
    window.open(shareLink, '_blank', 'width=600,height=400')
  }

  // Use native Web Share API if available (mobile)
  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: recipe.title,
          text: recipe.description,
          url: shareUrl,
        })
      } catch (err) {
        // User cancelled or error occurred
        console.log('Share cancelled')
      }
    } else {
      // Fallback: copy to clipboard
      handleShare('copy')
    }
  }

  return (
    <div className="share-buttons">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="share-toggle-button"
        aria-label="Toggle share options"
      >
        <span className="share-icon">📤</span>
        <span>Share Recipe</span>
        <span className={`share-arrow ${isExpanded ? 'expanded' : ''}`}>▼</span>
      </button>
      
      {isExpanded && (
        <div className="share-buttons-grid">
          <button
            onClick={() => handleShare('facebook')}
            className="share-button share-facebook"
            aria-label="Share on Facebook"
          >
            <span className="share-icon">📘</span>
            <span>Facebook</span>
          </button>
          <button
            onClick={() => handleShare('x')}
            className="share-button share-x"
            aria-label="Share on X"
          >
            <span className="share-icon">𝕏</span>
            <span>X</span>
          </button>
          <button
            onClick={() => handleShare('whatsapp')}
            className="share-button share-whatsapp"
            aria-label="Share on WhatsApp"
          >
            <span className="share-icon">💬</span>
            <span>WhatsApp</span>
          </button>
          <button
            onClick={() => handleShare('copy')}
            className="share-button share-copy"
            aria-label="Copy link"
          >
            <span className="share-icon">📋</span>
            <span>Copy Link</span>
          </button>
          {navigator.share && (
            <button
              onClick={handleNativeShare}
              className="share-button share-native"
              aria-label="Share"
            >
              <span className="share-icon">📤</span>
              <span>Share</span>
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default ShareButtons

