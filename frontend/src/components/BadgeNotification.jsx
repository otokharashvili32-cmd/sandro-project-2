import { useState, useEffect } from 'react'
import { getPendingNotifications } from '../utils/achievements'
import '../styles/BadgeNotification.css'

function BadgeNotification() {
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    const pending = getPendingNotifications()
    if (pending.length > 0) {
      setNotifications(pending)
      // Auto-hide after 5 seconds
      const timer = setTimeout(() => {
        setNotifications([])
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [])

  if (notifications.length === 0) return null

  return (
    <div className="badge-notifications">
      {notifications.map((badge, index) => (
        <div key={badge.id} className="badge-notification" style={{ animationDelay: `${index * 0.1}s` }}>
          <div className="badge-notification-content">
            <span className="badge-notification-icon">{badge.icon}</span>
            <div className="badge-notification-text">
              <div className="badge-notification-title">Achievement Unlocked!</div>
              <div className="badge-notification-name">{badge.name}</div>
              <div className="badge-notification-description">{badge.description}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default BadgeNotification

