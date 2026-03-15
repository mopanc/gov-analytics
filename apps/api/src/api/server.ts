import Fastify from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import { env } from '../config/env.js';
import { logger } from '../shared/logger.js';
import { AppError } from '../shared/errors.js';
import { contractsRouter } from '../modules/contracts/contracts.router.js';
import { suppliersRouter } from '../modules/suppliers/suppliers.router.js';
import { analyticsRouter } from '../modules/analytics/analytics.router.js';
import { budgetsRouter } from '../modules/budgets/budgets.router.js';

export async function buildServer() {
  const app = Fastify({
    logger: false, // We use our own pino instance
  });

  await app.register(cors, { origin: true });
  await app.register(rateLimit, { max: 100, timeWindow: '1 minute' });

  // Global error handler
  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof AppError) {
      reply.status(error.statusCode).send({
        error: error.code,
        message: error.message,
      });
      return;
    }

    logger.error(error, 'Unhandled error');
    reply.status(500).send({
      error: 'INTERNAL_ERROR',
      message: 'Internal server error',
    });
  });

  // Health check
  app.get('/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }));

  // Register module routes
  await app.register(contractsRouter, { prefix: '/api/contracts' });
  await app.register(suppliersRouter, { prefix: '/api/suppliers' });
  await app.register(analyticsRouter, { prefix: '/api/analytics' });
  await app.register(budgetsRouter, { prefix: '/api/budgets' });

  return app;
}

export async function startServer() {
  const app = await buildServer();

  await app.listen({ port: env.API_PORT, host: env.API_HOST });
  logger.info(`API server running on http://${env.API_HOST}:${env.API_PORT}`);

  return app;
}
