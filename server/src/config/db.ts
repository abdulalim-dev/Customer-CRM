import mysql from 'mysql2/promise';

interface DbConfig {
  host: string;
  user: string;
  password: string;
  database: string;
  port: number;
}

let pool: mysql.Pool | null = null;

const dbConfig: DbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'cdata_crm',
  port: parseInt(process.env.DB_PORT || '3306', 10),
};

export const connectDB = async (): Promise<void> => {
  try {
    // Create connection pool
    pool = mysql.createPool({
      ...dbConfig,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });

    // Test the connection
    const connection = await pool.getConnection();
    console.log('✅ MySQL connected successfully');
    connection.release();
  } catch (error: any) {
    console.error('❌ MySQL connection failed:', error.message);
    throw error;
  }
};

export const getPool = (): mysql.Pool => {
  if (!pool) {
    throw new Error('Database not initialized. Call connectDB() first.');
  }
  return pool;
};

export const disconnectDB = async (): Promise<void> => {
  try {
    if (pool) {
      await pool.end();
      console.log('✅ MySQL disconnected');
    }
  } catch (error) {
    console.error('Error disconnecting MySQL:', error);
  }
};

