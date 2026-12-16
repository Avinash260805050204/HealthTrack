import dotenv from 'dotenv';

dotenv.config();

const parseOrigins = (raw) =>
  (raw || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number.parseInt(process.env.PORT || '4000', 10),
  databaseUrl:
    process.env.DATABASE_URL ||
    'postgresql://healthtrack:healthtrack_dev_password@localhost:5432/healthtrack',
  pgSsl: process.env.PGSSL === 'true',
  corsOrigins: parseOrigins(process.env.CORS_ORIGIN),
};
