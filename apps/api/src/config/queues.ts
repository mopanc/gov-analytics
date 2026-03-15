import { Queue } from 'bullmq';
import { redisConnection } from './redis.js';

const defaultOpts = { connection: redisConnection };

export const downloadQueue = new Queue('download', {
  ...defaultOpts,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5_000 },
    removeOnComplete: { count: 100 },
    removeOnFail: { count: 500 },
  },
});

export const parseQueue = new Queue('parse', {
  ...defaultOpts,
  defaultJobOptions: {
    attempts: 2,
    removeOnComplete: { count: 100 },
    removeOnFail: { count: 500 },
  },
});

export const transformQueue = new Queue('transform', {
  ...defaultOpts,
  defaultJobOptions: {
    attempts: 2,
    removeOnComplete: { count: 100 },
    removeOnFail: { count: 500 },
  },
});

export const aggregateQueue = new Queue('aggregate', {
  ...defaultOpts,
  defaultJobOptions: {
    attempts: 2,
    removeOnComplete: { count: 50 },
    removeOnFail: { count: 100 },
  },
});
