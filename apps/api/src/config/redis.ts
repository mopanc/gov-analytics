import { env } from './env.js';

// Redis connection config shared by BullMQ queues and workers
// BullMQ creates its own ioredis instances internally
export const redisConnection = {
  host: new URL(env.REDIS_URL).hostname,
  port: Number(new URL(env.REDIS_URL).port) || 6379,
  maxRetriesPerRequest: null, // Required by BullMQ
};
