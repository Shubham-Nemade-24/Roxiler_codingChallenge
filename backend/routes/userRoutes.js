const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const pool = require('../db');
const { verifyToken, isOwner } = require('../middleware/auth');

router.put('/change-password', verifyToken, async (req, res) => {
    try {
        let { currentPassword, newPassword } = req.body;
        let userId = req.user.id;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ message: 'Current password and new password are required' });
        }

        if (newPassword.length < 8 || newPassword.length > 16) {
            return res.status(400).json({ message: 'New password must be between 8 and 16 characters' });
        }
        let hasUppercase = /[A-Z]/.test(newPassword);
        let hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(newPassword);
        if (!hasUppercase || !hasSpecial) {
            return res.status(400).json({ message: 'Password must have at least one uppercase letter and one special character' });
        }

        let userResult = await pool.query('SELECT password FROM users WHERE id = $1', [userId]);
        let userData = userResult.rows[0];

        // check if old password is correct first
        let isMatch = await bcrypt.compare(currentPassword, userData.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Current password is incorrect' });
        }

        let hashedPassword = await bcrypt.hash(newPassword, 10);
        await pool.query('UPDATE users SET password = $1 WHERE id = $2', [hashedPassword, userId]);

        res.json({ message: 'Password changed successfully' });
    } catch (err) {
        console.log('Change password error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/me', verifyToken, async (req, res) => {
    try {
        let userId = req.user.id;
        let result = await pool.query(
            'SELECT id, name, email, address, role FROM users WHERE id = $1',
            [userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.log('Get profile error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/owner/dashboard', verifyToken, isOwner, async (req, res) => {
    try {
        let ownerId = req.user.id;

        let storeResult = await pool.query('SELECT * FROM stores WHERE owner_id = $1', [ownerId]);

        if (storeResult.rows.length === 0) {
            return res.status(404).json({ message: 'No store found for this owner' });
        }

        let store = storeResult.rows[0];

        // get all users who rated this store
        let ratingsResult = await pool.query(
            `SELECT r.rating, u.name, u.email 
             FROM ratings r 
             JOIN users u ON r.user_id = u.id 
             WHERE r.store_id = $1
             ORDER BY r.created_at DESC`,
            [store.id]
        );

        let avgResult = await pool.query(
            'SELECT COALESCE(AVG(rating), 0) as average FROM ratings WHERE store_id = $1',
            [store.id]
        );

        let averageRating = parseFloat(parseFloat(avgResult.rows[0].average).toFixed(1));

        res.json({
            store: store,
            ratings: ratingsResult.rows,
            averageRating: averageRating
        });
    } catch (err) {
        console.log('Owner dashboard error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
