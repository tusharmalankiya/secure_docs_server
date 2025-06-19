const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');


module.exports.signup_user = async (req, res) => {
    console.log(req.body);
    console.log("User signup attempt:", req.body.username);
    const username = req.body.username;
    const name = req.body.name;
    const password = req.body.password;

    try {
        // Check if user already exists
        const existingUser = await User.findOne({ username });
        console.log("Existing user:", existingUser);
        if (existingUser) return res.status(400).json({ message: 'Username already exists' });

        // Create and save new user
        const newUser = new User({ name, username, password });
        await newUser.save();

        // Generate JWT token
        const token = jwt.sign({ userId: newUser._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.status(201).json({ token, message: 'SignUp successful' });
    } catch (err) {
        console.error('Signup error:', err.message);
        res.status(500).json({ message: 'Server error' });
    }
}



module.exports.login_user = async (req, res) => {
    console.log(req.body);
    console.log("User login attempt:", req.body.username);
    const username = req.body.username;
    const password = req.body.password;

    try {
    // 1. Find user
    const user = await User.findOne({ username });
    if (!user) return res.status(401).json({ message: 'Invalid username or password' });

    // 2. Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid username or password' });

    // 3. Create JWT
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.status(200).json({ token, message: 'Login successful' });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};