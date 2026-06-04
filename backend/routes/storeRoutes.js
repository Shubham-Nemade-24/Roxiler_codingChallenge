const express = require('express');
const router = express.Router();
const pool = require('../db');
const { verifyToken } = require('../middleware/auth');

router.use(verifyToken);

router.get('/', async (req, res) => {
    try {
        let userId = req.user.id;
        let { name, address } = req.query;

        let query = `
            SELECT s.id, s.name, s.email, s.address,
                   COALESCE(AVG(r.rating), 0) as overall_rating,
                   (SELECT rating FROM ratings WHERE user_id = $1 AND store_id = s.id) as user_rating  -- get this users rating too
            FROM stores s
            LEFT JOIN ratings r ON s.id = r.store_id
            WHERE 1=1
        `;
        let params = [userId];
        let paramCount = 1;

        if (name) {
            paramCount++;
            query += ` AND s.name ILIKE $${paramCount}`;
            params.push(`%${name}%`);
        }
        if (address) {
            paramCount++;
            query += ` AND s.address ILIKE $${paramCount}`;
            params.push(`%${address}%`);
        }

        query += ' GROUP BY s.id, s.name, s.email, s.address';
        query += ' ORDER BY s.name ASC';

        let result = await pool.query(query, params);

        let allStores = result.rows.map(store => ({
            ...store,
            overall_rating: parseFloat(parseFloat(store.overall_rating).toFixed(1))
        }));

        res.json(allStores);
    } catch (err) {
        console.log('Get stores error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.post('/:id/rate', async (req, res) => {
    try {
        let storeId = req.params.id;
        let userId = req.user.id;
        let { rating } = req.body;

        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ message: 'Rating must be between 1 and 5' });
        }

        let storeCheck = await pool.query('SELECT * FROM stores WHERE id = $1', [storeId]);
        if (storeCheck.rows.length === 0) {
            return res.status(404).json({ message: 'Store not found' });
        }

        let existingRating = await pool.query(
            'SELECT * FROM ratings WHERE user_id = $1 AND store_id = $2',
            [userId, storeId]
        );

        // if already rated then update, else insert new
        if (existingRating.rows.length > 0) {
            await pool.query(
                'UPDATE ratings SET rating = $1 WHERE user_id = $2 AND store_id = $3',
                [rating, userId, storeId]
            );
            res.json({ message: 'Rating updated successfully' });
        } else {
            await pool.query(
                'INSERT INTO ratings (user_id, store_id, rating) VALUES ($1, $2, $3)',
                [userId, storeId, rating]
            );
            res.json({ message: 'Rating submitted successfully' });
        }
    } catch (err) {
        console.log('Rating error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
