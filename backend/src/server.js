import { env } from './config/env.js';
import pool from './config/db.js';
import app from './app.js';

const server = app.listen(env.port, () => {
  console.log(`API listening on :${env.port} (${env.nodeEnv})`);
});

const shutdown = () => {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);