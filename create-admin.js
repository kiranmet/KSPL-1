import pg from 'pg';
import bcrypt from 'bcryptjs';

const { Client } = pg;

async function createAdmin() {
    const client = new Client({
        host: 'localhost',
        port: 5432,
        database: 'evershop',
        user: 'postgres',
        password: 'shelbygt500'
    });

    try {
        await client.connect();
        console.log('Connected to database');

        // Hash the password
        const hashedPassword = await bcrypt.hash('admin123', 10);

        // Create admin user
        const result = await client.query(`
            INSERT INTO admin_user (email, password, full_name, status, created_at, updated_at)
            VALUES ($1, $2, $3, $4, NOW(), NOW())
            RETURNING *
        `, ['admin@evershop.io', hashedPassword, 'Admin User', 1]);

        console.log('✅ Admin user created successfully!');
        console.log('📧 Email: admin@evershop.io');
        console.log('🔑 Password: admin123');
        console.log('👤 User ID:', result.rows[0].admin_user_id);

        await client.end();
    } catch (error) {
        console.error('❌ Error:', error.message);
        await client.end();
        process.exit(1);
    }
}

createAdmin();
