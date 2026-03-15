import { startServer } from './api/server.js';
import { logger } from './shared/logger.js';

async function main() {
  try {
    await startServer();
  } catch (error) {
    logger.fatal(error, 'Failed to start server');
    process.exit(1);
  }
}

main();
