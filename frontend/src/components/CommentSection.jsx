import { useState, useEffect } from 'react'
import '../styles/CommentSection.css'

function CommentSection({ recipeId }) {
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [username, setUsername] = useState('')

  useEffect(() => {
    loadComments()
    // Get username from localStorage if user is logged in
    const userData = localStorage.getItem('user')
    if (userData) {
      const user = JSON.parse(userData)
      setUsername(user.username || 'Guest')
    } else {
      setUsername('Guest')
    }
  }, [recipeId])

  const loadComments = () => {
    const savedComments = JSON.parse(localStorage.getItem(`recipeComments_${recipeId}`) || '[]')
    setComments(savedComments)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!newComment.trim()) return

    const comment = {
      id: Date.now(),
      username: username,
      text: newComment.trim(),
      timestamp: new Date().toISOString(),
      date: new Date().toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }

    const updatedComments = [comment, ...comments]
    localStorage.setItem(`recipeComments_${recipeId}`, JSON.stringify(updatedComments))
    setComments(updatedComments)
    setNewComment('')
  }

  const deleteComment = (commentId) => {
    const updatedComments = comments.filter(c => c.id !== commentId)
    localStorage.setItem(`recipeComments_${recipeId}`, JSON.stringify(updatedComments))
    setComments(updatedComments)
  }

  return (
    <div className="comment-section">
      <h2>💬 Comments & Tips</h2>
      
      <form onSubmit={handleSubmit} className="comment-form">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Share your thoughts, tips, or modifications..."
          className="comment-input"
          rows="3"
        />
        <button type="submit" className="comment-submit-button">
          Post Comment
        </button>
      </form>

      <div className="comments-list">
        {comments.length === 0 ? (
          <div className="no-comments">
            <p>No comments yet. Be the first to share your thoughts! 💭</p>
          </div>
        ) : (
          comments.map(comment => (
            <div key={comment.id} className="comment-item">
              <div className="comment-header">
                <div className="comment-author">
                  <span className="comment-avatar">{comment.username.charAt(0).toUpperCase()}</span>
                  <span className="comment-username">{comment.username}</span>
                </div>
                <div className="comment-date">{comment.date}</div>
              </div>
              <div className="comment-text">{comment.text}</div>
              <button 
                onClick={() => deleteComment(comment.id)} 
                className="comment-delete-button"
                title="Delete comment"
              >
                🗑️
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default CommentSection

