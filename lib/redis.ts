import Redis from 'ioredis';

const redisUrl = process.env.REDIS_URL;

const redisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  maxRetriesPerRequest: null, // Required for BullMQ
  enableReadyCheck: false, // Improve performance for high concurrency
  enableOfflineQueue: true,
  retryStrategy: (times: number) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
  reconnectOnError: (err: Error) => {
    const targetError = 'READONLY';
    if (err.message.includes(targetError)) {
      // Only reconnect when the error contains "READONLY"
      return true;
    }
    return false;
  },
  // Connection pool settings for concurrency
  lazyConnect: false,
  // Keep-alive settings
  keepAlive: 30000,
};

const createRedisClient = () => (redisUrl ? new Redis(redisUrl) : new Redis(redisConfig));

export const redis = createRedisClient();

export const pubClient = createRedisClient();
export const subClient = createRedisClient();

// Event listeners for monitoring
redis.on('error', (err) => {
  console.error('Redis error:', err);
});

redis.on('connect', () => {
  console.log('Redis connected');
});

redis.on('ready', () => {
  console.log('Redis ready');
});

pubClient.on('error', (err) => {
  console.error('Redis pub client error:', err);
});

subClient.on('error', (err) => {
  console.error('Redis sub client error:', err);
});
