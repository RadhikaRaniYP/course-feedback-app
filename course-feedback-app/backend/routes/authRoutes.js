const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '1h' });
};

router.post('/signup', async (req, res) => {
    // Add validation
    const { name, email, password } = req.body;
    try {
        const user = await User.create({ name, email, password });
        const token = generateToken(user._id, user.role);
        res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    } catch (error) {
        res.status(400).json({ message: 'User already exists' });
    }
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password))) {
        const token = generateToken(user._id, user.role);
        res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    } else {
        res.status(401).json({ message: 'Invalid credentials' });
    }
});

module.exports = router;