import { useState, useEffect, useRef } from 'react'
import '../styles/CookingTimer.css'

function CookingTimer({ prepTime, cookTime }) {
  const [timers, setTimers] = useState([])
  const [isPlaying, setIsPlaying] = useState({})
  const intervalRef = useRef({})

  useEffect(() => {
    // Cleanup intervals on unmount
    return () => {
      Object.values(intervalRef.current).forEach(interval => {
        if (interval) clearInterval(interval)
      })
    }
  }, [])

  const startTimer = (label, duration) => {
    const timerId = `${label}-${Date.now()}`
    const endTime = Date.now() + duration * 60 * 1000 // Convert minutes to milliseconds

    setTimers(prev => [...prev, {
      id: timerId,
      label,
      duration,
      endTime,
      remaining: duration * 60
    }])

    setIsPlaying(prev => ({ ...prev, [timerId]: true }))

    intervalRef.current[timerId] = setInterval(() => {
      setTimers(prev => prev.map(timer => {
        if (timer.id === timerId) {
          const remaining = Math.max(0, Math.floor((timer.endTime - Date.now()) / 1000))
          if (remaining === 0) {
            clearInterval(intervalRef.current[timerId])
            playNotificationSound()
            setIsPlaying(prev => ({ ...prev, [timerId]: false }))
          }
          return { ...timer, remaining }
        }
        return timer
      }))
    }, 1000)
  }

  const toggleTimer = (timerId) => {
    const timer = timers.find(t => t.id === timerId)
    if (!timer) return

    if (isPlaying[timerId]) {
      // Pause timer
      clearInterval(intervalRef.current[timerId])
      setIsPlaying(prev => ({ ...prev, [timerId]: false }))
    } else {
      // Resume timer
      const remaining = timer.remaining
      const endTime = Date.now() + remaining * 1000
      setTimers(prev => prev.map(t => 
        t.id === timerId ? { ...t, endTime } : t
      ))
      setIsPlaying(prev => ({ ...prev, [timerId]: true }))

      intervalRef.current[timerId] = setInterval(() => {
        setTimers(prev => prev.map(t => {
          if (t.id === timerId) {
            const remaining = Math.max(0, Math.floor((t.endTime - Date.now()) / 1000))
            if (remaining === 0) {
              clearInterval(intervalRef.current[timerId])
              playNotificationSound()
              setIsPlaying(prev => ({ ...prev, [timerId]: false }))
            }
            return { ...t, remaining }
          }
          return t
        }))
      }, 1000)
    }
  }

  const stopTimer = (timerId) => {
    clearInterval(intervalRef.current[timerId])
    delete intervalRef.current[timerId]
    setTimers(prev => prev.filter(t => t.id !== timerId))
    setIsPlaying(prev => {
      const newState = { ...prev }
      delete newState[timerId]
      return newState
    })
  }

  const playNotificationSound = () => {
    // Create a simple beep sound using Web Audio API
    const audioContext = new (window.AudioContext || window.webkitAudioContext)()
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    oscillator.frequency.value = 800
    oscillator.type = 'sine'

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)

    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.5)
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="cooking-timer-section">
      <h3>⏱️ Cooking Timers</h3>
      <div className="timer-buttons">
        {prepTime > 0 && (
          <button
            onClick={() => startTimer('Prep Time', prepTime)}
            className="timer-set-button"
          >
            ⏱️ Prep Timer ({prepTime} min)
          </button>
        )}
        {cookTime > 0 && (
          <button
            onClick={() => startTimer('Cook Time', cookTime)}
            className="timer-set-button"
          >
            🔥 Cook Timer ({cookTime} min)
          </button>
        )}
        {(prepTime > 0 && cookTime > 0) && (
          <button
            onClick={() => {
              startTimer('Prep Time', prepTime)
              setTimeout(() => startTimer('Cook Time', cookTime), prepTime * 60 * 1000)
            }}
            className="timer-set-button timer-set-both"
          >
            ⏱️🔥 Both Timers
          </button>
        )}
      </div>

      {timers.length > 0 && (
        <div className="active-timers">
          <h4>Active Timers</h4>
          {timers.map(timer => (
            <div key={timer.id} className={`timer-display ${timer.remaining === 0 ? 'finished' : ''}`}>
              <div className="timer-info">
                <div className="timer-label">{timer.label}</div>
                <div className="timer-time">{formatTime(timer.remaining)}</div>
              </div>
              <div className="timer-controls">
                <button
                  onClick={() => toggleTimer(timer.id)}
                  className="timer-control-button"
                  disabled={timer.remaining === 0}
                >
                  {isPlaying[timer.id] ? '⏸️' : '▶️'}
                </button>
                <button
                  onClick={() => stopTimer(timer.id)}
                  className="timer-control-button timer-stop"
                >
                  ⏹️
                </button>
              </div>
              {timer.remaining === 0 && (
                <div className="timer-finished">⏰ Time's up!</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default CookingTimer

