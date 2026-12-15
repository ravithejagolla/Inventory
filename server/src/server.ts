import { createApp } from './app.js';
import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './database/mongodb.js';
import { seedAdmin } from './database/seed.js';

async function start() {
  await connectDatabase();
  await seedAdmin();
  const server = createApp().listen(env.port, () => {
    console.log(`Inventory API listening on http://localhost:${env.port}`);
  });
  const shutdown = async () => {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

start().catch((error) => {
  console.error('Failed to start MongoDB server:', error);
  process.exit(1);
});
