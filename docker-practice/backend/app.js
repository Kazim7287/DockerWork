const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());

// ENV variables
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;

// Retry connection function
const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("MongoDB connected ✅");
  } catch (err) {
    console.log("MongoDB connection failed, retrying in 5s...");
    setTimeout(connectDB, 5000);
  }
};

connectDB();

// Schema
const userSchema = new mongoose.Schema({
  name: String
});

const User = mongoose.model('User', userSchema);

// Routes

// ✅ Root endpoint for GET /api/
app.get('/', (req, res) => {
  res.json({ message: "Welcome to the Docker API! 🚀" });
});

// ✅ Get all users
app.get('/users', async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: "DB error" });
  }
});

// ✅ Get user by ID
app.get('/users/:id', async (req, res) => {
  try {
    const userId = req.params.id;
    
    // Check if ID is valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ error: "Invalid user ID format" });
    }
    
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    
    res.json(user);
  } catch (err) {
    console.error("Error fetching user:", err);
    res.status(500).json({ error: "Failed to fetch user" });
  }
});

// ✅ Create new user
app.post('/users', async (req, res) => {
  try {
    const user = new User({ name: req.body.name });
    await user.save();

    res.json({
      message: "User saved to DB ✅",
      user
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to save user" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});