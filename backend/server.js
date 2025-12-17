require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
const cloudinary = require('cloudinary').v2;
const multer = require('multer');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({ dest: uploadsDir });
const app = express();
const PORT = process.env.PORT || 5000;

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Check if Cloudinary is configured
if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
  console.log('✅ Cloudinary configured successfully');
} else {
  console.log('⚠️  Cloudinary not configured - image upload will be disabled');
}

// PostgreSQL connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// Test database connection
pool.on('connect', () => {
  console.log('✅ Connected to PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('❌ Unexpected error on idle client', err);
  process.exit(-1);
});

// Initialize database - create users and favorites tables if they don't exist
async function initDatabase() {
  try {
    // Create users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        username VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    console.log('✅ Users table ready');
    
    // Add role column if it doesn't exist (for existing databases)
    try {
      await pool.query(`
        ALTER TABLE users 
        ADD COLUMN IF NOT EXISTS role VARCHAR(50) DEFAULT 'user'
      `);
    } catch (error) {
      // Column might already exist, ignore error
      if (!error.message.includes('duplicate column')) {
        console.warn('Warning adding role column:', error.message);
      }
    }

    // Create favorites table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS favorites (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        recipe_id INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, recipe_id)
      )
    `);
    
    console.log('✅ Favorites table ready');

    // Insert default users if they don't exist
    const checkUsers = await pool.query('SELECT COUNT(*) FROM users');
    
    // Check and create default test users
    const testUserCheck = await pool.query('SELECT * FROM users WHERE email = $1', ['test@example.com']);
    if (testUserCheck.rows.length === 0) {
      await pool.query(
        'INSERT INTO users (email, username, password) VALUES ($1, $2, $3)',
        ['test@example.com', 'testuser', 'password123']
      );
    }
    
    const demoUserCheck = await pool.query('SELECT * FROM users WHERE email = $1', ['demo@example.com']);
    if (demoUserCheck.rows.length === 0) {
      await pool.query(
        'INSERT INTO users (email, username, password) VALUES ($1, $2, $3)',
        ['demo@example.com', 'demo', 'demo123']
      );
    }
    
    // Add user's account if it doesn't exist (set as admin)
    const userCheck = await pool.query('SELECT * FROM users WHERE email = $1', ['xarashvilisandro@gmail.com']);
    if (userCheck.rows.length === 0) {
      await pool.query(
        'INSERT INTO users (email, username, password, role) VALUES ($1, $2, $3, $4)',
        ['xarashvilisandro@gmail.com', 'sandro', 'password123', 'admin']
      );
      console.log('✅ Admin account xarashvilisandro@gmail.com created');
    } else {
      // Update existing user to admin and reset password to ensure it's correct
      await pool.query(
        'UPDATE users SET role = $1, password = $2 WHERE email = $3',
        ['admin', 'password123', 'xarashvilisandro@gmail.com']
      );
      console.log('✅ User account xarashvilisandro@gmail.com set as admin with password reset');
    }
    
    if (parseInt(checkUsers.rows[0].count) === 0) {
      console.log('✅ Default users created');
    }
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    throw error;
  }
}

// Middleware
app.use(cors());
app.use(express.json());

// Community recipes (public feed - all user-submitted recipes)
const communityRecipes = [];

// Hardcoded recipes data (in-memory storage)
const recipes = [
  {
    id: 1,
    title: 'Classic Spaghetti Carbonara',
    description: 'A traditional Italian pasta dish with eggs, cheese, and pancetta.',
    ingredients: [
      '400g spaghetti',
      '200g pancetta',
      '4 large eggs',
      '100g Parmesan cheese',
      'Black pepper',
      'Salt'
    ],
    instructions: [
      'Cook spaghetti according to package directions',
      'Fry pancetta until crispy',
      'Whisk eggs with grated Parmesan',
      'Combine hot pasta with pancetta',
      'Add egg mixture off heat, tossing quickly',
      'Season with black pepper and serve'
    ],
    prepTime: 10,
    cookTime: 15,
    servings: 4,
    difficulty: 'Medium',
    category: 'Italian',
    image: 'https://res.cloudinary.com/dzawh0g4q/image/upload/v1765455195/carbonara-horizontal-mediumSquareAt3X-v2_qqggia.jpg',
    authorId: 1,
    createdAt: new Date().toISOString()
  },
  {
    id: 2,
    title: 'Chocolate Chip Cookies',
    description: 'Soft and chewy chocolate chip cookies that are perfect for any occasion.',
    ingredients: [
      '2 1/4 cups all-purpose flour',
      '1 tsp baking soda',
      '1 tsp salt',
      '1 cup butter, softened',
      '3/4 cup granulated sugar',
      '3/4 cup brown sugar',
      '2 large eggs',
      '2 tsp vanilla extract',
      '2 cups chocolate chips'
    ],
    instructions: [
      'Preheat oven to 375°F',
      'Mix flour, baking soda, and salt',
      'Cream butter and sugars',
      'Add eggs and vanilla',
      'Gradually blend in flour mixture',
      'Stir in chocolate chips',
      'Drop rounded tablespoons onto ungreased baking sheets',
      'Bake for 9-11 minutes'
    ],
    prepTime: 15,
    cookTime: 11,
    servings: 24,
    difficulty: 'Easy',
    category: 'Dessert',
    image: 'https://res.cloudinary.com/dzawh0g4q/image/upload/v1765455398/peanut-butter-chocolate-chip-cookies-4_x7cgus.jpg',
    authorId: 1,
    createdAt: new Date().toISOString()
  },
  {
    id: 3,
    title: 'Grilled Chicken Salad',
    description: 'A healthy and refreshing salad with grilled chicken, mixed greens, and a tangy vinaigrette.',
    ingredients: [
      '2 chicken breasts',
      '6 cups mixed greens',
      '1 cup cherry tomatoes',
      '1/2 cucumber, sliced',
      '1/4 red onion, thinly sliced',
      '1/4 cup feta cheese',
      '2 tbsp olive oil',
      '1 tbsp lemon juice',
      'Salt and pepper to taste'
    ],
    instructions: [
      'Season chicken breasts with salt and pepper',
      'Grill chicken for 6-7 minutes per side',
      'Let chicken rest, then slice',
      'Combine mixed greens, tomatoes, cucumber, and onion',
      'Whisk together olive oil, lemon juice, salt, and pepper',
      'Toss salad with dressing',
      'Top with sliced chicken and feta cheese',
      'Serve immediately'
    ],
    prepTime: 15,
    cookTime: 15,
    servings: 2,
    difficulty: 'Easy',
    category: 'Healthy',
    image: '',
    authorId: 2,
    createdAt: new Date().toISOString()
  },
  {
    id: 4,
    title: 'Japanese Tamago Kake Gohan (Egg Rice)',
    description: 'A simple Japanese comfort food with raw egg mixed into hot rice.',
    ingredients: [
      '1 hot bowl of steamed rice',
      '1 raw egg',
      '1 tsp soy sauce',
      'Pinch of salt',
      'Optional: green onions'
    ],
    instructions: [
      'Crack the egg into the hot rice',
      'Add soy sauce',
      'Stir vigorously until creamy',
      'Top with green onions and serve'
    ],
    prepTime: 3,
    cookTime: 0,
    servings: 1,
    difficulty: 'Easy',
    category: 'Japanese',
    image: '',
    authorId: 1,
    createdAt: new Date().toISOString()
  },
  {
    id: 5,
    title: 'Italian Bruschetta',
    description: 'Classic Italian appetizer with fresh tomatoes, garlic, and basil on toasted bread.',
    ingredients: [
      '4 slices baguette',
      '2 tomatoes',
      '1 clove garlic',
      'Olive oil',
      'Salt & pepper',
      'Basil'
    ],
    instructions: [
      'Toast the bread',
      'Rub garlic on each slice',
      'Mix chopped tomatoes, basil, oil, salt, pepper',
      'Spoon mixture onto bread and serve'
    ],
    prepTime: 10,
    cookTime: 5,
    servings: 2,
    difficulty: 'Easy',
    category: 'Italian',
    image: '',
    authorId: 1,
    createdAt: new Date().toISOString()
  },
  {
    id: 6,
    title: 'Georgian Eggs with Tomatoes (Chirbuli)',
    description: 'Traditional Georgian dish with eggs poached in a spiced tomato sauce.',
    ingredients: [
      '3 eggs',
      '2 tomatoes',
      'Onion',
      'Butter',
      'Paprika',
      'Parsley',
      'Salt & pepper'
    ],
    instructions: [
      'Sauté onion in butter',
      'Add diced tomatoes and cook until soft',
      'Add spices',
      'Crack eggs on top and cover until cooked',
      'Garnish with parsley'
    ],
    prepTime: 10,
    cookTime: 13,
    servings: 2,
    difficulty: 'Medium',
    category: 'Georgian',
    image: '',
    authorId: 1,
    createdAt: new Date().toISOString()
  },
  {
    id: 7,
    title: 'Mexican Chicken Quesadilla',
    description: 'Crispy tortilla filled with chicken, cheese, and jalapeños.',
    ingredients: [
      '2 tortillas',
      '1 cup shredded chicken',
      '1 cup shredded cheese',
      'Jalapeños',
      'Salt & pepper'
    ],
    instructions: [
      'Heat tortilla in pan',
      'Add chicken, cheese, jalapeños',
      'Fold and cook both sides until golden',
      'Slice and serve with salsa'
    ],
    prepTime: 10,
    cookTime: 10,
    servings: 2,
    difficulty: 'Easy',
    category: 'Mexican',
    image: '',
    authorId: 1,
    createdAt: new Date().toISOString()
  },
  {
    id: 8,
    title: 'American Banana Pancakes',
    description: 'Fluffy pancakes made with mashed banana for natural sweetness.',
    ingredients: [
      '1 banana',
      '1 egg',
      '½ cup flour',
      '½ cup milk',
      '1 tsp baking powder',
      'Butter'
    ],
    instructions: [
      'Mash banana',
      'Whisk egg, milk, flour, baking powder',
      'Fry pancakes in butter until golden'
    ],
    prepTime: 5,
    cookTime: 8,
    servings: 2,
    difficulty: 'Easy',
    category: 'Breakfast',
    image: '',
    authorId: 1,
    createdAt: new Date().toISOString()
  },
  {
    id: 9,
    title: 'Indian Butter Chicken (Simplified)',
    description: 'Creamy and flavorful Indian curry with tender chicken.',
    ingredients: [
      '300g chicken breast',
      'Butter',
      'Tomato sauce',
      'Cream',
      'Garlic',
      'Curry powder',
      'Salt'
    ],
    instructions: [
      'Cook chicken in butter',
      'Add garlic and curry',
      'Pour tomato sauce + cream',
      'Simmer until thick',
      'Serve with rice or naan'
    ],
    prepTime: 10,
    cookTime: 20,
    servings: 3,
    difficulty: 'Medium',
    category: 'Indian',
    image: '',
    authorId: 1,
    createdAt: new Date().toISOString()
  },
  {
    id: 10,
    title: 'French Croque Monsieur',
    description: 'Classic French grilled ham and cheese sandwich.',
    ingredients: [
      '2 slices white bread',
      '2 slices ham',
      '1 cup shredded cheese',
      'Butter',
      'Dijon mustard'
    ],
    instructions: [
      'Spread mustard on bread',
      'Add ham + cheese',
      'Close and butter the outside',
      'Fry both sides until golden and melty'
    ],
    prepTime: 5,
    cookTime: 8,
    servings: 1,
    difficulty: 'Easy',
    category: 'French',
    image: '',
    authorId: 1,
    createdAt: new Date().toISOString()
  }
];

// Basic route
app.get('/', (req, res) => {
  res.json({ message: 'Backend server is running!' });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is healthy' });
});

// Image upload endpoint (Cloudinary)
app.post('/api/upload-image', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    // Check if Cloudinary is configured
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      return res.status(500).json({ error: 'Cloudinary is not configured. Please add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to your .env file' });
    }

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'tapa-recipes', // Optional: organize images in a folder
      transformation: [
        { width: 800, height: 600, crop: 'limit' }, // Resize while maintaining aspect ratio
        { quality: 'auto' } // Optimize quality
      ]
    });

    // Delete the temporary file
    fs.unlinkSync(req.file.path);

    res.json({
      success: true,
      imageUrl: result.secure_url,
      publicId: result.public_id
    });
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    
    // Clean up temporary file on error
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (unlinkError) {
        console.error('Error deleting temp file:', unlinkError);
      }
    }

    res.status(500).json({
      error: 'Failed to upload image',
      details: error.message
    });
  }
});

// Get all recipes
app.get('/api/recipes', (req, res) => {
  res.json(recipes);
});

// Get single recipe by ID
app.get('/api/recipes/:id', (req, res) => {
  const recipeId = parseInt(req.params.id);
  const recipe = recipes.find(r => r.id === recipeId);
  
  if (!recipe) {
    return res.status(404).json({ error: 'Recipe not found' });
  }
  
  res.json(recipe);
});

// Update existing recipe
app.put('/api/recipes/:id', async (req, res) => {
  const recipeId = parseInt(req.params.id);
  const { title, description, ingredients, instructions, prepTime, cookTime, servings, difficulty, category, image } = req.body;

  // Check authentication
  const token = req.headers.authorization;
  if (!token) {
    return res.status(401).json({ success: false, error: 'Authentication required' });
  }

  try {
    // Get user ID from token
    const userId = parseInt(token.split('-')[1]);
    
    // Get user role from database
    const userResult = await pool.query(
      'SELECT id, role FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({ success: false, error: 'Invalid token' });
    }

    const user = userResult.rows[0];
    const isAdmin = user.role === 'admin';

    // Find recipe
    const recipeIndex = recipes.findIndex(r => r.id === recipeId);
    if (recipeIndex === -1) {
      return res.status(404).json({ error: 'Recipe not found' });
    }

    const recipe = recipes[recipeIndex];

    // Check if user is the owner or admin
    if (recipe.authorId !== userId && !isAdmin) {
      return res.status(403).json({ 
        success: false,
        error: 'You can only edit recipes you created' 
      });
    }

    // Validation - check required fields
    if (!title || !description || !ingredients || !instructions || !prepTime || !cookTime || !servings || !difficulty || !category) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        required: ['title', 'description', 'ingredients', 'instructions', 'prepTime', 'cookTime', 'servings', 'difficulty', 'category']
      });
    }

    // Validate that ingredients and instructions are arrays
    if (!Array.isArray(ingredients) || !Array.isArray(instructions)) {
      return res.status(400).json({ 
        error: 'Ingredients and instructions must be arrays'
      });
    }

    // Update recipe (preserve ID and createdAt, update updatedAt)
    const updatedRecipe = {
      ...recipes[recipeIndex],
      title: title.trim(),
      description: description.trim(),
      ingredients: ingredients.map(ing => ing.trim()).filter(ing => ing !== ''),
      instructions: instructions.map(inst => inst.trim()).filter(inst => inst !== ''),
      prepTime: parseInt(prepTime),
      cookTime: parseInt(cookTime),
      servings: parseInt(servings),
      difficulty: difficulty.trim(),
      category: category.trim(),
      image: image || '',
      updatedAt: new Date().toISOString()
    };

    recipes[recipeIndex] = updatedRecipe;

    // Return updated recipe
    res.json({
      success: true,
      message: 'Recipe updated successfully',
      recipe: updatedRecipe
    });
  } catch (error) {
    console.error('Update recipe error:', error);
    res.status(500).json({ success: false, error: 'Failed to update recipe' });
  }
});

// Delete recipe
app.delete('/api/recipes/:id', (req, res) => {
  const recipeId = parseInt(req.params.id);

  // Find recipe
  const recipeIndex = recipes.findIndex(r => r.id === recipeId);
  if (recipeIndex === -1) {
    return res.status(404).json({ 
      success: false,
      error: 'Recipe not found' 
    });
  }

  // Remove recipe from array
  recipes.splice(recipeIndex, 1);

  // Return success message
  res.json({
    success: true,
    message: 'Recipe deleted successfully'
  });
});

// Create new recipe
app.post('/api/recipes', (req, res) => {
  const { title, description, ingredients, instructions, prepTime, cookTime, servings, difficulty, category, image, authorId } = req.body;

  // Validation - check required fields
  if (!title || !description || !ingredients || !instructions || !prepTime || !cookTime || !servings || !difficulty || !category) {
    return res.status(400).json({ 
      error: 'Missing required fields',
      required: ['title', 'description', 'ingredients', 'instructions', 'prepTime', 'cookTime', 'servings', 'difficulty', 'category']
    });
  }

  // Validate that ingredients and instructions are arrays
  if (!Array.isArray(ingredients) || !Array.isArray(instructions)) {
    return res.status(400).json({ 
      error: 'Ingredients and instructions must be arrays'
    });
  }

  // Generate new ID (find the highest ID and add 1)
  const maxId = recipes.length > 0 ? Math.max(...recipes.map(r => r.id)) : 0;
  const newId = maxId + 1;

  // Create new recipe object
  const newRecipe = {
    id: newId,
    title: title.trim(),
    description: description.trim(),
    ingredients: ingredients.map(ing => ing.trim()).filter(ing => ing !== ''),
    instructions: instructions.map(inst => inst.trim()).filter(inst => inst !== ''),
    prepTime: parseInt(prepTime),
    cookTime: parseInt(cookTime),
    servings: parseInt(servings),
    difficulty: difficulty.trim(),
    category: category.trim(),
    image: image || '',
    authorId: authorId || 1,
    createdAt: new Date().toISOString()
  };

  // Add recipe to in-memory array
  recipes.push(newRecipe);
  
  // Also add to community recipes feed
  communityRecipes.push(newRecipe);

  // Return created recipe with 201 status
  res.status(201).json({
    success: true,
    message: 'Recipe created successfully',
    recipe: newRecipe
  });
});

// Get all community recipes (public feed)
app.get('/api/community/recipes', (req, res) => {
  res.json(communityRecipes);
});

// Get recipe recommendations based on similarity
app.get('/api/recipes/:id/recommendations', (req, res) => {
  const recipeId = parseInt(req.params.id);
  
  // Find the recipe
  const recipe = recipes.find(r => r.id === recipeId);
  if (!recipe) {
    return res.status(404).json({ error: 'Recipe not found' });
  }
  
  // Get all recipes except the current one
  const otherRecipes = recipes.filter(r => r.id !== recipeId);
  
  // Score recipes based on similarity
  const scoredRecipes = otherRecipes.map(rec => {
    let score = 0;
    
    // Match by category (higher weight)
    if (rec.category && recipe.category && rec.category.toLowerCase() === recipe.category.toLowerCase()) {
      score += 10;
    }
    
    // Match by ingredients similarity
    if (recipe.ingredients && rec.ingredients) {
      const recipeIngs = recipe.ingredients.map(ing => ing.toLowerCase());
      const recIngs = rec.ingredients.map(ing => ing.toLowerCase());
      
      // Count common ingredients
      const commonIngs = recipeIngs.filter(ing => 
        recIngs.some(recIng => recIng.includes(ing) || ing.includes(recIng))
      );
      score += commonIngs.length * 2;
    }
    
    return { recipe: rec, score };
  });
  
  // Sort by score (highest first) and get top 6
  const recommendations = scoredRecipes
    .sort((a, b) => b.score - a.score)
    .filter(item => item.score > 0) // Only include recipes with some similarity
    .slice(0, 6)
    .map(item => item.recipe);
  
  res.json(recommendations);
});

// Authentication endpoints
app.post('/api/auth/register', async (req, res) => {
  const { email, password, username } = req.body;

  // Validation
  if (!email || !password || !username) {
    return res.status(400).json({
      success: false,
      error: 'Email, password, and username are required'
    });
  }

  try {
    // Check if user already exists
    const existingUser = await pool.query(
      'SELECT * FROM users WHERE email = $1 OR username = $2',
      [email.toLowerCase(), username]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'User with this email or username already exists'
      });
    }

    // Create new user (in production, hash the password!)
    const result = await pool.query(
      'INSERT INTO users (email, username, password) VALUES ($1, $2, $3) RETURNING id, email, username, created_at',
      [email.toLowerCase(), username, password] // In production, hash this with bcrypt!
    );

    const newUser = result.rows[0];

    // Return user without password
    res.status(201).json({
      success: true,
      message: 'Registration successful',
      user: {
        id: newUser.id,
        email: newUser.email,
        username: newUser.username,
        createdAt: newUser.created_at
      },
      token: `token-${newUser.id}-${Date.now()}`
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      error: 'Registration failed. Please try again.'
    });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  // Validation
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      error: 'Email and password are required'
    });
  }

  try {
    // Find user
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email.toLowerCase()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    const user = result.rows[0];

    // Check password (in production, use bcrypt.compare!)
    if (user.password !== password) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    // Return user without password
    res.json({
      success: true,
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role || 'user',
        createdAt: user.created_at
      },
      token: `token-${user.id}-${Date.now()}`
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Login failed. Please try again.'
    });
  }
});

// Get current user (for future use)
app.get('/api/auth/me', async (req, res) => {
  const token = req.headers.authorization;
  if (!token) {
    return res.status(401).json({ success: false, error: 'No token provided' });
  }
  
  try {
    // Simple token extraction (in production, use JWT!)
    const userId = parseInt(token.split('-')[1]);
    const result = await pool.query(
      'SELECT id, email, username, role, created_at FROM users WHERE id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, error: 'Invalid token' });
    }

    const user = result.rows[0];
    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: (user.role || 'user'),
        createdAt: user.created_at
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ success: false, error: 'Failed to get user' });
  }
});

// Favorites endpoints
app.post('/api/favorites/toggle', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ success: false, error: 'No token provided' });
    }

    const token = authHeader;
    const userId = parseInt(token.split('-')[1]);
    const { recipeId } = req.body;

    if (!recipeId) {
      return res.status(400).json({ success: false, error: 'Recipe ID is required' });
    }

    // Check if favorite exists
    const existing = await pool.query(
      'SELECT * FROM favorites WHERE user_id = $1 AND recipe_id = $2',
      [userId, recipeId]
    );

    if (existing.rows.length > 0) {
      // Remove from favorites
      await pool.query(
        'DELETE FROM favorites WHERE user_id = $1 AND recipe_id = $2',
        [userId, recipeId]
      );
      res.json({ success: true, favorited: false, message: 'Removed from favorites' });
    } else {
      // Add to favorites
      await pool.query(
        'INSERT INTO favorites (user_id, recipe_id) VALUES ($1, $2)',
        [userId, recipeId]
      );
      res.json({ success: true, favorited: true, message: 'Added to favorites' });
    }
  } catch (error) {
    console.error('Toggle favorite error:', error);
    res.status(500).json({ success: false, error: 'Failed to toggle favorite' });
  }
});

app.get('/api/favorites/check/:recipeId', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.json({ favorited: false });
    }

    const token = authHeader;
    const userId = parseInt(token.split('-')[1]);
    const recipeId = parseInt(req.params.recipeId);

    const result = await pool.query(
      'SELECT * FROM favorites WHERE user_id = $1 AND recipe_id = $2',
      [userId, recipeId]
    );

    res.json({ favorited: result.rows.length > 0 });
  } catch (error) {
    console.error('Check favorite error:', error);
    res.json({ favorited: false });
  }
});

// Get favorites for current user (from token)
app.get('/api/favorites', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ success: false, error: 'No token provided' });
    }

    const token = authHeader;
    const userId = parseInt(token.split('-')[1]);

    const result = await pool.query(
      'SELECT recipe_id FROM favorites WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );

    const favoriteIds = result.rows.map(row => row.recipe_id);
    res.json(favoriteIds);
  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({ success: false, error: 'Failed to get favorites' });
  }
});

app.get('/api/favorites/:userId', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ success: false, error: 'No token provided' });
    }

    const token = authHeader;
    const tokenUserId = parseInt(token.split('-')[1]);
    const requestedUserId = parseInt(req.params.userId);

    // Verify user can only see their own favorites
    if (tokenUserId !== requestedUserId) {
      return res.status(403).json({ success: false, error: 'Unauthorized' });
    }

    const result = await pool.query(
      'SELECT recipe_id FROM favorites WHERE user_id = $1 ORDER BY created_at DESC',
      [requestedUserId]
    );

    const favoriteIds = result.rows.map(row => row.recipe_id);
    
    // Get full recipe data for each favorite
    const favoriteRecipes = favoriteIds
      .map(id => recipes.find(r => r.id === id))
      .filter(r => r !== undefined); // Filter out any undefined recipes

    res.json({ 
      success: true, 
      favorites: favoriteRecipes,
      favoriteIds 
    });
  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({ success: false, error: 'Failed to get favorites' });
  }
});

// Admin check endpoint
app.get('/api/admin/check', async (req, res) => {
  try {
    const token = req.headers.authorization;
    if (!token) {
      return res.json({ isAdmin: false });
    }

    const userId = parseInt(token.split('-')[1]);
    const result = await pool.query(
      'SELECT role FROM users WHERE id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return res.json({ isAdmin: false });
    }

    const role = result.rows[0].role || 'user';
    const isAdmin = role === 'admin';
    res.json({ isAdmin });
  } catch (error) {
    console.error('Admin check error:', error);
    res.status(500).json({ error: 'Admin check failed', details: error.message });
  }
});

// Get all hardcoded recipes (for admin panel)
app.get('/api/admin/recipes', async (req, res) => {
  try {
    const token = req.headers.authorization;
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const userId = parseInt(token.split('-')[1]);
    const result = await pool.query(
      'SELECT role FROM users WHERE id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(403).json({ error: 'User not found' });
    }
    
    const role = result.rows[0].role || 'user';
    if (role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    // Return only hardcoded recipes (not community recipes)
    res.json({ recipes });
  } catch (error) {
    console.error('Get admin recipes error:', error);
    res.status(500).json({ error: 'Failed to get recipes' });
  }
});

// Update recipe image (admin only, hardcoded recipes only)
app.put('/api/admin/recipes/:id/image', async (req, res) => {
  try {
    const token = req.headers.authorization;
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const userId = parseInt(token.split('-')[1]);
    const userResult = await pool.query(
      'SELECT role FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0 || userResult.rows[0].role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const recipeId = parseInt(req.params.id);
    const { imageUrl } = req.body;

    if (!imageUrl) {
      return res.status(400).json({ error: 'Image URL is required' });
    }

    // Check if recipe exists in hardcoded recipes (not community)
    const recipeIndex = recipes.findIndex(r => r.id === recipeId);
    if (recipeIndex === -1) {
      return res.status(404).json({ error: 'Recipe not found or cannot be modified (only hardcoded recipes can be updated)' });
    }

    // Check if recipe is in community recipes (user-submitted)
    const isCommunityRecipe = communityRecipes.some(r => r.id === recipeId);
    if (isCommunityRecipe) {
      return res.status(403).json({ error: 'Cannot modify user-submitted recipes' });
    }

    // Update the recipe image
    recipes[recipeIndex].image = imageUrl;

    res.json({
      success: true,
      message: 'Recipe image updated successfully',
      recipe: recipes[recipeIndex]
    });
  } catch (error) {
    console.error('Update recipe image error:', error);
    res.status(500).json({ error: 'Failed to update recipe image' });
  }
});

// Debug endpoint to see current state (for development only!)
app.get('/api/debug/state', async (req, res) => {
  try {
    const userCountResult = await pool.query('SELECT COUNT(*) FROM users');
    const usersResult = await pool.query('SELECT id FROM users');
    res.json({
      recipesCount: recipes.length,
      recipeIds: recipes.map(r => r.id),
      usersCount: parseInt(userCountResult.rows[0].count),
      userIds: usersResult.rows.map(u => u.id)
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get debug state', details: error.message });
  }
});

// Start server
app.listen(PORT, async () => {
  console.log(`Server is running on port ${PORT}`);
  
  try {
    // Initialize database
    await initDatabase();
    
    // Get users count
    const userCount = await pool.query('SELECT COUNT(*) FROM users');
    console.log(`✅ Database connected - ${userCount.rows[0].count} users in database`);
    
    console.log(`Pre-seeded ${recipes.length} recipes (IDs: ${recipes.map(r => r.id).join(', ')})`);
  } catch (error) {
    console.error('❌ Failed to initialize database:', error);
    console.log('Server started but database operations may fail');
  }
});

