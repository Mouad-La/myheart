const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || 'appointment-db',
  port: Number(process.env.DB_PORT) || 5432,
  user: process.env.DB_USERNAME || 'appointmentuser',
  password: process.env.DB_PASSWORD || 'appointmentpass',
  database: process.env.DB_NAME || 'appointmentdb'
});

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS doctors (
      id SERIAL PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      specialty VARCHAR(150),
      is_available BOOLEAN DEFAULT TRUE
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS appointments (
      id SERIAL PRIMARY KEY,
      patient_id BIGINT NOT NULL,
      doctor_id INTEGER NOT NULL REFERENCES doctors(id),
      scheduled_at TIMESTAMPTZ NOT NULL,
      status VARCHAR(50) NOT NULL DEFAULT 'SCHEDULED',
      notes TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
}

module.exports = {
  pool,
  initDb
};

