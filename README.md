# Sandro Web Application

A beginner-friendly web application built with Node.js (Express) backend and React frontend.

## 📋 Prerequisites

Make sure you have the following installed:
- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)

## 🚀 Getting Started

### Installation

1. Install all dependencies (root, backend, and frontend):
   ```bash
   npm run install-all
   ```

   Or install them separately:
   ```bash
   npm install              # Root dependencies
   cd backend && npm install    # Backend dependencies
   cd ../frontend && npm install # Frontend dependencies
   ```

### Running the Application

#### Option 1: Run both servers together (Recommended)
From the root directory:
```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:5000`
- Frontend server on `http://localhost:3000`

#### Option 2: Run servers separately

**Backend only:**
```bash
npm run server
# or
cd backend && npm run dev
```

**Frontend only:**
```bash
npm run client
# or
cd frontend && npm run dev
```

## 📁 Project Structure

```
project-root/
├── backend/              # Node.js Express backend
│   ├── server.js         # Main server file
│   └── package.json      # Backend dependencies
├── frontend/             # React frontend
│   ├── src/              # React source files
│   └── package.json      # Frontend dependencies
├── doc/                  # Documentation
│   ├── 01_FEATURES.md    # Features reference
│   ├── 02_ARCHITECTURE.md # Architecture decisions
│   └── [DATE]_UPDATE.md  # Daily update logs
└── package.json          # Root workspace config
```

## 📚 Documentation

All documentation is stored in the `doc/` folder:
- **01_FEATURES.md** - Potential features and functionalities
- **02_ARCHITECTURE.md** - Technical architecture and decisions
- **[DATE]_UPDATE.md** - Daily progress updates

## 🛠️ Current Status

- ✅ Backend server set up with Express
- ✅ Frontend React application with Vite
- ✅ Recipe listing and detail pages
- ✅ Login/Register pages (UI only)
- ✅ Add Recipe form (frontend only)
- ✅ Favorites functionality with localStorage
- ✅ React Router for navigation
- ✅ Responsive styling
- ✅ Documentation structure in place

## 📋 Available Features

### Backend Endpoints
- `GET /api/recipes` - Get all recipes
- `GET /api/recipes/:id` - Get single recipe
- `POST /api/auth/login` - Login (placeholder)
- `POST /api/auth/register` - Register (placeholder)

### Frontend Pages
- **Home/Recipes List** - Browse all recipes
- **Recipe Detail** - View full recipe with ingredients and instructions
- **Login/Register** - Authentication forms (UI only)
- **Add Recipe** - Form to create new recipes (frontend only)
- **Favorites** - View favorited recipes stored in localStorage

## 🎯 Next Steps

1. Implement actual authentication logic
2. Add POST endpoint for creating recipes
3. Add search and filtering
4. Implement recipe editing/deletion
5. Add more features as needed

## 💡 Tips for Beginners

- The backend API runs on port 5000
- The frontend runs on port 3000
- Always run the backend first before starting the frontend
- Check the browser console for any connection errors
- All API endpoints are prefixed with `/api/`

Happy coding! 🎉

