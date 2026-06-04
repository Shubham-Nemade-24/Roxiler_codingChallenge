const { Pool } = require('pg');

let pool = new Pool({
    user: 'shubhamnemade',
    host: 'localhost',
    database: 'store_rating_db',
    password: '',
    port: 5432
});

pool.query('SELECT NOW()', (err, res) => {
    if (err) {
        console.log('Database connection error:', err.message);
    } else {
        console.log('Database connected successfully');
    }
});

module.exports = pool;
