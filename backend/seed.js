const bcrypt = require('bcryptjs');
const pool = require('./db');

async function seed() {
    try {
        console.log('Creating tables...');

        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name VARCHAR(60) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                address VARCHAR(400),
                role VARCHAR(20) NOT NULL DEFAULT 'user'
            )
        `);

        await pool.query(`
            CREATE TABLE IF NOT EXISTS stores (
                id SERIAL PRIMARY KEY,
                name VARCHAR(60) NOT NULL,
                email VARCHAR(255),
                address VARCHAR(400),
                owner_id INTEGER REFERENCES users(id) ON DELETE SET NULL
            )
        `);

        await pool.query(`
            CREATE TABLE IF NOT EXISTS ratings (
                id SERIAL PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                store_id INTEGER NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
                rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(user_id, store_id)
            )
        `);

        console.log('Tables created successfully!');

        let existing = await pool.query("SELECT * FROM users WHERE email = 'admin@admin.com'");
        if (existing.rows.length > 0) {
            console.log('Admin user already exists, skipping...');
            process.exit(0);
        }

        // create default admin account
        let hashedPassword = await bcrypt.hash('Admin@123', 10);
        await pool.query(
            "INSERT INTO users (name, email, password, address, role) VALUES ($1, $2, $3, $4, $5)",
            ['System Administrator User', 'admin@admin.com', hashedPassword, 'Admin Office, Main Street, City', 'admin']
        );

        console.log('Admin user created successfully!');
        console.log('Email: admin@admin.com');
        console.log('Password: Admin@123');

        process.exit(0);
    } catch (err) {
        console.log('Seed error:', err);
        process.exit(1);
    }
}

seed();
