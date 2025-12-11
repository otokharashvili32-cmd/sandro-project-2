import { useState } from 'react'
import '../styles/StepByStepMode.css'

function StepByStepMode({ instructions }) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isActive, setIsActive] = useState(false)

  if (!instructions || instructions.length === 0) return null

  const totalSteps = instructions.length
  const progress = ((currentStep + 1) / totalSteps) * 100

  const handleNext = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleFinish = () => {
    setIsActive(false)
    setCurrentStep(0)
  }

  const handleStart = () => {
    setIsActive(true)
    setCurrentStep(0)
  }

  if (!isActive) {
    return (
      <div className="step-by-step-container">
        <button onClick={handleStart} className="start-step-mode-button">
          📖 Start Step-by-Step Mode
        </button>
      </div>
    )
  }

  return (
    <div className="step-by-step-container active">
      <div className="step-by-step-header">
        <h3>Step-by-Step Cooking Guide</h3>
        <button onClick={handleFinish} className="exit-step-mode-button">
          ✕
        </button>
      </div>
      
      <div className="step-progress-bar">
        <div 
          className="step-progress-fill" 
          style={{ width: `${progress}%` }}
        ></div>
      </div>
      
      <div className="step-counter">
        Step {currentStep + 1} of {totalSteps}
      </div>
      
      <div className="step-content">
        <div className="step-number">Step {currentStep + 1}</div>
        <div className="step-instruction">
          {instructions[currentStep]}
        </div>
      </div>
      
      <div className="step-navigation">
        <button
          onClick={handlePrevious}
          disabled={currentStep === 0}
          className="step-nav-button step-nav-prev"
        >
          ← Previous
        </button>
        <button
          onClick={handleNext}
          disabled={currentStep === totalSteps - 1}
          className="step-nav-button step-nav-next"
        >
          {currentStep === totalSteps - 1 ? 'Finish' : 'Next →'}
        </button>
      </div>
    </div>
  )
}

export default StepByStepMode

