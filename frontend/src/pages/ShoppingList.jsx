import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import '../styles/ShoppingList.css'

function ShoppingList() {
  const [shoppingList, setShoppingList] = useState([])
  const [checkedItems, setCheckedItems] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    loadShoppingList()
    loadCheckedItems()
  }, [])

  const loadShoppingList = () => {
    const saved = JSON.parse(localStorage.getItem('shoppingList') || '[]')
    setShoppingList(saved)
  }

  const loadCheckedItems = () => {
    const saved = JSON.parse(localStorage.getItem('shoppingListChecked') || '[]')
    setCheckedItems(saved)
  }

  const toggleItem = (index) => {
    const newChecked = checkedItems.includes(index)
      ? checkedItems.filter(i => i !== index)
      : [...checkedItems, index]
    
    setCheckedItems(newChecked)
    localStorage.setItem('shoppingListChecked', JSON.stringify(newChecked))
  }

  const removeItem = (index) => {
    const updated = shoppingList.filter((_, i) => i !== index)
    setShoppingList(updated)
    localStorage.setItem('shoppingList', JSON.stringify(updated))
    
    // Update checked items indices
    const updatedChecked = checkedItems
      .filter(i => i !== index)
      .map(i => i > index ? i - 1 : i)
    setCheckedItems(updatedChecked)
    localStorage.setItem('shoppingListChecked', JSON.stringify(updatedChecked))
  }

  const clearAll = () => {
    setShoppingList([])
    setCheckedItems([])
    localStorage.removeItem('shoppingList')
    localStorage.removeItem('shoppingListChecked')
  }

  const handlePrint = () => {
    window.print()
  }

  if (shoppingList.length === 0) {
    return (
      <div className="shopping-list-page">
        <div className="shopping-list-header">
          <h1>🛒 Shopping List</h1>
        </div>
        <div className="empty-shopping-list">
          <div className="empty-icon">🛒</div>
          <p>Your shopping list is empty</p>
          <p className="empty-subtext">Add ingredients from recipes to build your shopping list!</p>
          <Link to="/" className="link-button">Browse Recipes</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="shopping-list-page">
      <div className="shopping-list-header">
        <h1>🛒 Shopping List</h1>
        <div className="shopping-list-actions">
          <button onClick={clearAll} className="clear-all-button">
            🗑️ Clear All
          </button>
          <button onClick={handlePrint} className="print-button">
            🖨️ Print
          </button>
        </div>
      </div>

      <div className="shopping-list-content">
        <div className="shopping-list-stats">
          <span>{checkedItems.length} of {shoppingList.length} items checked</span>
        </div>

        <ul className="shopping-list-items">
          {shoppingList.map((item, index) => (
            <li 
              key={index}
              className={`shopping-item ${checkedItems.includes(index) ? 'checked' : ''}`}
            >
              <label className="shopping-item-label">
                <input
                  type="checkbox"
                  checked={checkedItems.includes(index)}
                  onChange={() => toggleItem(index)}
                  className="shopping-item-checkbox"
                />
                <span className="shopping-item-text">{item}</span>
              </label>
              <button
                onClick={() => removeItem(index)}
                className="remove-item-button"
                title="Remove item"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default ShoppingList

