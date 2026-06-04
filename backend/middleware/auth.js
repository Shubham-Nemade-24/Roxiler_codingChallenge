const jwt = require('jsonwebtoken');

const SECRET_KEY = 'mysecretkey123';

function verifyToken(req, res, next) {
    let token = req.headers['authorization'];

    if (!token) {
        return res.status(401).json({ message: 'No token provided' });
    }

    // remove "Bearer " prefix
    if (token.startsWith('Bearer ')) {
        token = token.slice(7);
    }

    try {
        let decoded = jwt.verify(token, SECRET_KEY);
        req.user = decoded;
        next();
    } catch (err) {
        console.log('Token verification failed:', err.message);
        return res.status(401).json({ message: 'Invalid token' });
    }
}

function isAdmin(req, res, next) {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Access denied. Admins only.' });
    }
    next();
}

function isOwner(req, res, next) {
    if (req.user.role !== 'owner') {
        return res.status(403).json({ message: 'Access denied. Store owners only.' });
    }
    next();
}

module.exports = { verifyToken, isAdmin, isOwner, SECRET_KEY };
