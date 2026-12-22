import pool from './src/config/database';

async function migrate() {
  try {
    const client = await pool.connect();
    
    // Create login table if not exists
    await client.query(`
      CREATE TABLE IF NOT EXISTS login (
        id SERIAL PRIMARY KEY,
        correo VARCHAR(150) UNIQUE NOT NULL,
        contrasena VARCHAR(255) NOT NULL,
        admin_id INTEGER REFERENCES administrators(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('Login table created or exists.');

    // Get all administrators
    const { rows: admins } = await client.query('SELECT * FROM administrators');
    
    for (const admin of admins) {
      // Check if they are already in login table
      const { rows: existingLogin } = await client.query('SELECT * FROM login WHERE correo = $1', [admin.email]);
      
      if (existingLogin.length === 0) {
        // Insert into login
        await client.query(
          'INSERT INTO login (correo, contrasena, admin_id) VALUES ($1, $2, $3)',
          [admin.email, admin.password, admin.id]
        );
        console.log(`Migrated admin: ${admin.email}`);
      }
    }
    
    console.log('Migration complete.');
    client.release();
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();
