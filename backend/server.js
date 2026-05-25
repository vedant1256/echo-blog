const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/db');

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json()); 

// --- ROUTES ---
app.use('/api/auth', require('./routes/auth')); 
app.use('/api/posts', require('./routes/posts')); 
app.use('/api/comments', require('./routes/comments')); // <-- Comments route added!

// A simple test route
app.get('/', (req, res) => {
  res.send('EchoBlog API is running!');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});