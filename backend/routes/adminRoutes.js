const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const pool = require('../db');
const { verifyToken, isAdmin } = require('../middleware/auth');

router.use(verifyToken);
router.use(isAdmin);

router.get('/dashboard', async (req, res) => {
    try {
        let usersCount = await pool.query('SELECT COUNT(*) FROM users');
        let storesCount = await pool.query('SELECT COUNT(*) FROM stores');
        let ratingsCount = await pool.query('SELECT COUNT(*) FROM ratings');

        res.json({
            totalUsers: parseInt(usersCount.rows[0].count),
            totalStores: parseInt(storesCount.rows[0].count),
            totalRatings: parseInt(ratingsCount.rows[0].count)
        });
    } catch (err) {
        console.log('Dashboard error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.post('/add-user', async (req, res) => {
    try {
        let { name, email, password, address, role } = req.body;

        if (!name || !email || !password || !address || !role) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        if (!['admin', 'user', 'owner'].includes(role)) {
            return res.status(400).json({ message: 'Invalid role. Must be admin, user or owner' });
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
        let hasUppercase = /[A-Z]/.test(password);
        let hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
        if (!hasUppercase || !hasSpecial) {
            return res.status(400).json({ message: 'Password must have at least one uppercase letter and one special character' });
        }

        let emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: 'Please enter a valid email' });
        }

        let existing = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (existing.rows.length > 0) {
            return res.status(400).json({ message: 'Email already exists' });
        }

        let hashedPassword = await bcrypt.hash(password, 10);
        let result = await pool.query(
            'INSERT INTO users (name, email, password, address, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, role',
            [name, email, hashedPassword, address, role]
        );

        res.status(201).json({ message: 'User added successfully', user: result.rows[0] });
    } catch (err) {
        console.log('Add user error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.post('/add-store', async (req, res) => {
    try {
        let { name, email, address, owner_id } = req.body;

        if (!name || !email || !address) {
            return res.status(400).json({ message: 'Name, email and address are required' });
        }

        if (name.length < 20 || name.length > 60) {
            return res.status(400).json({ message: 'Store name must be between 20 and 60 characters' });
        }

        let emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: 'Please enter a valid email' });
        }

        if (address.length > 400) {
            return res.status(400).json({ message: 'Address must be less than 400 characters' });
        }

        let result = await pool.query(
            'INSERT INTO stores (name, email, address, owner_id) VALUES ($1, $2, $3, $4) RETURNING *',
            [name, email, address, owner_id || null]
        );

        res.status(201).json({ message: 'Store added successfully', store: result.rows[0] });
    } catch (err) {
        console.log('Add store error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/users', async (req, res) => {
    try {
        let { name, email, address, role, sortBy, order } = req.query;

        let query = 'SELECT id, name, email, address, role FROM users WHERE 1=1';
        let params = [];
        let paramCount = 0;

        if (name) {
            paramCount++;
            query += ` AND name ILIKE $${paramCount}`;
            params.push(`%${name}%`);
        }
        if (email) {
            paramCount++;
            query += ` AND email ILIKE $${paramCount}`;
            params.push(`%${email}%`);
        }
        if (address) {
            paramCount++;
            query += ` AND address ILIKE $${paramCount}`;
            params.push(`%${address}%`);
        }
        if (role) {
            paramCount++;
            query += ` AND role = $${paramCount}`;
            params.push(role);
        }

        let allowedSortFields = ['name', 'email', 'address', 'role'];
        if (sortBy && allowedSortFields.includes(sortBy)) {
            let sortOrder = order === 'desc' ? 'DESC' : 'ASC';
            query += ` ORDER BY ${sortBy} ${sortOrder}`;
        } else {
            query += ' ORDER BY id ASC';
        }

        let result = await pool.query(query, params);
        res.json(result.rows);
    } catch (err) {
        console.log('Get users error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/stores', async (req, res) => {
    try {
        let { name, email, address, sortBy, order } = req.query;

        // join stores with ratings to get avg rating
        let query = `
            SELECT s.id, s.name, s.email, s.address, 
                   COALESCE(AVG(r.rating), 0) as rating
            FROM stores s
            LEFT JOIN ratings r ON s.id = r.store_id
            WHERE 1=1
        `;
        let params = [];
        let paramCount = 0;

        if (name) {
            paramCount++;
            query += ` AND s.name ILIKE $${paramCount}`;
            params.push(`%${name}%`);
        }
        if (email) {
            paramCount++;
            query += ` AND s.email ILIKE $${paramCount}`;
            params.push(`%${email}%`);
        }
        if (address) {
            paramCount++;
            query += ` AND s.address ILIKE $${paramCount}`;
            params.push(`%${address}%`);
        }

        query += ' GROUP BY s.id, s.name, s.email, s.address';

        let allowedSortFields = ['name', 'email', 'address', 'rating'];
        if (sortBy && allowedSortFields.includes(sortBy)) {
            let sortOrder = order === 'desc' ? 'DESC' : 'ASC';
            if (sortBy === 'rating') {
                query += ` ORDER BY rating ${sortOrder}`;
            } else {
                query += ` ORDER BY s.${sortBy} ${sortOrder}`;
            }
        } else {
            query += ' ORDER BY s.id ASC';
        }

        let result = await pool.query(query, params);

        let allStores = result.rows.map(store => ({
            ...store,
            rating: parseFloat(parseFloat(store.rating).toFixed(1))
        }));

        res.json(allStores);
    } catch (err) {
        console.log('Get stores error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/user/:id', async (req, res) => {
    try {
        let userId = req.params.id;

        let userResult = await pool.query(
            'SELECT id, name, email, address, role FROM users WHERE id = $1',
            [userId]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        let userData = userResult.rows[0];

        // if owner, also fetch their store rating
        if (userData.role === 'owner') {
            let storeResult = await pool.query(
                `SELECT s.name as store_name, COALESCE(AVG(r.rating), 0) as rating
                 FROM stores s 
                 LEFT JOIN ratings r ON s.id = r.store_id
                 WHERE s.owner_id = $1
                 GROUP BY s.id, s.name`,
                [userId]
            );
            if (storeResult.rows.length > 0) {
                userData.store = storeResult.rows[0];
                userData.store.rating = parseFloat(parseFloat(userData.store.rating).toFixed(1));
            }
        }

        res.json(userData);
    } catch (err) {
        console.log('Get user detail error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/store-owners', async (req, res) => {
    try {
        let result = await pool.query(
            "SELECT id, name, email FROM users WHERE role = 'owner'"
        );
        res.json(result.rows);
    } catch (err) {
        console.log('Get store owners error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
