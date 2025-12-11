import { Routes, Route, Link, useLocation } from 'react-router-dom'
import { createContext, useState, useEffect } from 'react'
import Home from './pages/Home'
import RecipesList from './pages/RecipesList'
import RecipeDetail from './pages/RecipeDetail'
import Login from './pages/Login'
import Register from './pages/Register'
import AddRecipe from './pages/AddRecipe'
import EditRecipe from './pages/EditRecipe'
import Favorites from './pages/Favorites'
import Search from './pages/Search'
import Profile from './pages/Profile'
import RandomRecipe from './pages/RandomRecipe'
import ShoppingList from './pages/ShoppingList'
import FridgeSearch from './pages/FridgeSearch'
import MealPlanner from './pages/MealPlanner'
import ThemeToggle from './components/ThemeToggle'
import BadgeNotification from './components/BadgeNotification'
import Challenges from './pages/Challenges'
import CommunityFeed from './pages/CommunityFeed'
import AdminPanel from './pages/AdminPanel'
import './App.css'

// Create Theme Context
export const ThemeContext = createContext()

function App() {
  const location = useLocation()
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register'
  
  // Theme state - load from localStorage or default to 'light'
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('theme')
    return savedTheme || 'light'
  })

  // Apply theme to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'dark' ? 'light' : 'dark')
  }

  // Check if user is logged in
  const isLoggedIn = !!localStorage.getItem('token')
  const user = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null
  const isAdmin = user?.role === 'admin'

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.location.href = '/'
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <div className="App">
      {!isAuthPage && (
        <nav className="navbar">
          {isLoggedIn && user && (
            <span className="nav-user nav-user-left">{user.username}</span>
          )}
          <div className="nav-container">
            <Link to="/" className="nav-logo">🍳 TAPA</Link>
            <div className="nav-links">
              <Link to="/" className="nav-link">Home</Link>
              <Link to="/recipes" className="nav-link">Recipes</Link>
              <Link to="/search" className="nav-link">Search</Link>
              <Link to="/favorites" className="nav-link">Favorites</Link>
              <Link to="/shopping-list" className="nav-link">🛒 Shopping List</Link>
              <Link to="/fridge-search" className="nav-link">🍽️ What's in Your Fridge?</Link>
              <Link to="/meal-planner" className="nav-link">📅 Meal Planner</Link>
              <Link to="/add-recipe" className="nav-link">Add Recipe</Link>
              <Link to="/random" className="nav-link">🎲 Surprise Me!</Link>
              {!isLoggedIn && (
                <>
                  <Link to="/login" className="nav-button nav-button-login">
                    Login
                  </Link>
                  <Link to="/register" className="nav-button nav-button-signup">
                    Sign Up
                  </Link>
                </>
              )}
            </div>
            {isLoggedIn && (
              <>
                {isAdmin && (
                  <Link to="/admin" className="nav-link nav-link-admin">🔐 Admin</Link>
                )}
                <Link to="/profile" className="nav-link nav-link-right">👤 Profile</Link>
              </>
            )}
          </div>
        </nav>
      )}

      <main className={`main-content ${isAuthPage ? 'auth-page-main' : ''}`}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/recipes" element={<RecipesList />} />
          <Route path="/search" element={<Search />} />
          <Route path="/random" element={<RandomRecipe />} />
          <Route path="/recipe/:id" element={<RecipeDetail />} />
          <Route path="/recipe/:id/edit" element={<EditRecipe />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/add-recipe" element={<AddRecipe />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/community" element={<CommunityFeed />} />
          <Route path="/shopping-list" element={<ShoppingList />} />
          <Route path="/fridge-search" element={<FridgeSearch />} />
          <Route path="/meal-planner" element={<MealPlanner />} />
          <Route path="/challenges" element={<Challenges />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/admin" element={<AdminPanel />} />
        </Routes>
      </main>
      </div>
    </ThemeContext.Provider>
  )
}

export default App

