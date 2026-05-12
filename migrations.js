const { Client } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
};

async function migrate() {
    // 1. Connect to default 'postgres' database to create 'RECORDS' if needed
    const client = new Client({ ...dbConfig, database: 'postgres' });
    try {
        await client.connect();
        const dbName = process.env.DB_NAME.toLowerCase();
        const res = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName]);
        if (res.rowCount === 0) {
            console.log(`Creating database ${dbName}...`);
            await client.query(`CREATE DATABASE ${dbName}`);
        } else {
            console.log(`Database ${dbName} already exists.`);
        }
    } catch (err) {
        console.error('Error creating database:', err);
    } finally {
        await client.end();
    }

    // 2. Connect to the new database to create tables
    const recordsClient = new Client({ ...dbConfig, database: process.env.DB_NAME.toLowerCase() });
    try {
        await recordsClient.connect();
        
        console.log('Creating tables...');
        
        // Create users table
        await recordsClient.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                username VARCHAR(50) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL
            )
        `);

        // Create books table
        await recordsClient.query(`
            CREATE TABLE IF NOT EXISTS books (
                id SERIAL PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                author VARCHAR(255) NOT NULL,
                year INTEGER,
                status VARCHAR(50) DEFAULT 'available',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Seed admin user
        const adminCheck = await recordsClient.query('SELECT * FROM users WHERE username = $1', ['admin']);
        if (adminCheck.rowCount === 0) {
            const hashedPassword = await bcrypt.hash('admin123', 10);
            await recordsClient.query('INSERT INTO users (username, password) VALUES ($1, $2)', ['admin', hashedPassword]);
            console.log('Admin user created (admin/admin123)');
        }

        console.log('Migration completed successfully.');
    } catch (err) {
        console.error('Error during migration:', err);
    } finally {
        await recordsClient.end();
    }
}

migrate();
