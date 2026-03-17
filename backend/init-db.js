import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT || 5433,
});

async function init() {
  try {
    console.log('Connecting to database and executing initialization schema...');
    
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        role VARCHAR(50) NOT NULL
      );
      
      CREATE TABLE IF NOT EXISTS projects (
        id UUID PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        status VARCHAR(50) NOT NULL,
        requestor_id VARCHAR(50) REFERENCES users(id),
        reviewer_id VARCHAR(50) REFERENCES users(id),
        implementor_id VARCHAR(50) REFERENCES users(id),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
      
      CREATE TABLE IF NOT EXISTS release_docs (
        id UUID PRIMARY KEY,
        project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
        purpose TEXT,
        phase VARCHAR(100),
        objective TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS checklist_steps (
        id UUID PRIMARY KEY,
        project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
        header VARCHAR(255) NOT NULL,
        details JSONB DEFAULT '[]'::jsonb,
        completed_steps JSONB DEFAULT '[]'::jsonb,
        order_index INT DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS parameters (
        id UUID PRIMARY KEY,
        project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        type VARCHAR(100),
        path TEXT,
        value TEXT,
        actual_path TEXT,
        actual_value TEXT,
        is_new BOOLEAN DEFAULT true
      );
    `);
    
    // Insert mock users
    await pool.query(`
      INSERT INTO users (id, name, role) VALUES 
      ('u1', 'Alice (Requestor)', 'Requestor'),
      ('u2', 'Bob (Reviewer)', 'Reviewer'),
      ('u3', 'Charlie (Implementor)', 'Implementor')
      ON CONFLICT (id) DO NOTHING;
    `);

    console.log('✅ Database tables and default users initialized successfully!');
  } catch (err) {
    console.error('❌ Error initializing database:', err);
  } finally {
    pool.end();
  }
}

init();
