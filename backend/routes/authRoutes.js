const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const { SECRET_KEY } = require('../middleware/auth');

router.post('/signup', async (req, res) => {
    try {
        let { name, email, password, address } = req.body;

        if (!name || !email || !password || !address) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        if (name.length < 20 || name.length > 60) {
            return res.status(400).json({ message: 'Name must be between 20 and 60 characters' });
        }

        if (address.length > 400) {
            return res.status(400).json({ message: 'Address must be less than 400 characters' });
        }

        if (password.length < 8 || password.length > 16) {
            return res.status(400).json({ message: 'Password must be between 8 and 16 characters' });
        }
        // need atleast 1 uppercase and 1 special char
        let hasUppercase = /[A-Z]/.test(password);
        let hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
        if (!hasUppercase || !hasSpecial) {
            return res.status(400).json({ message: 'Password must have at least one uppercase letter and one special character' });
        }

        let emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: 'Please enter a valid email' });
        }

        let existingUser = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (existingUser.rows.length > 0) {
            return res.status(400).json({ message: 'Email already registered' });
        }

        // hash password before saving
        let hashedPassword = await bcrypt.hash(password, 10);

        let result = await pool.query(
            'INSERT INTO users (name, email, password, address, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, role',
            [name, email, hashedPassword, address, 'user']
        );

        let newUser = result.rows[0];
        res.status(201).json({ message: 'User registered successfully', user: newUser });

    } catch (err) {
        console.log('Signup error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.post('/login', async (req, res) => {
    try {
        var { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        var userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

        if (userResult.rows.length === 0) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        var userData = userResult.rows[0];

        // compare with hashed password in db
        var isMatch = await bcrypt.compare(password, userData.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        var token = jwt.sign(
            { id: userData.id, email: userData.email, role: userData.role, name: userData.name },
            SECRET_KEY,
            { expiresIn: '24h' }
        );

        res.json({
            message: 'Login successful',
            token: token,
            user: {
                id: userData.id,
                name: userData.name,
                email: userData.email,
                role: userData.role
            }
        });

    } catch (err) {
        console.log('Login error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
