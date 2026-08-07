import Redis from 'ioredis';

let redisClient = null;
let isRedisConnected = false;

const initRedis = () => {
  if (redisClient) return redisClient;

  const redisUrl = process.env.REDIS_URL;
  const host = process.env.REDIS_HOST || '127.0.0.1';
  const port = parseInt(process.env.REDIS_PORT || '6379', 10);
  const password = process.env.REDIS_PASSWORD || undefined;

  try {
    const options = {
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false, // Prevents blocking requests if Redis is offline
      connectTimeout: 2000,
      retryStrategy: (times) => {
        if (times > 3) {
          return null; // Stop reconnect retries gracefully if offline
        }
        return Math.min(times * 200, 1000);
      }
    };

    if (password) options.password = password;

    redisClient = redisUrl 
      ? new Redis(redisUrl, options) 
      : new Redis({ host, port, ...options });

    redisClient.on('connect', () => {
      isRedisConnected = true;
      console.log('🔴 Redis connected successfully');
    });

    redisClient.on('ready', () => {
      isRedisConnected = true;
    });

    redisClient.on('error', (err) => {
      isRedisConnected = false;
      // Suppress repeated stack traces when local redis server is stopped
    });

    redisClient.on('end', () => {
      isRedisConnected = false;
    });

  } catch (err) {
    console.warn('⚠️ Could not initialize Redis client:', err.message);
  }

  return redisClient;
};

export const getRedisClient = () => {
  if (!redisClient) {
    initRedis();
  }
  return redisClient;
};

export const isRedisAvailable = () => isRedisConnected;

/**
 * Get value from Redis cache by key
 */
export const redisGet = async (key) => {
  try {
    if (!isRedisConnected) return null;
    const client = getRedisClient();
    if (!client) return null;
    const data = await client.get(key);
    return data ? JSON.parse(data) : null;
  } catch (err) {
    return null;
  }
};

/**
 * Set value in Redis cache with optional TTL in seconds (default 5 minutes)
 */
export const redisSet = async (key, value, ttlSeconds = 300) => {
  try {
    if (!isRedisConnected) return false;
    const client = getRedisClient();
    if (!client) return false;
    const serialized = JSON.stringify(value);
    if (ttlSeconds) {
      await client.set(key, serialized, 'EX', ttlSeconds);
    } else {
      await client.set(key, serialized);
    }
    return true;
  } catch (err) {
    return false;
  }
};

/**
 * Delete key(s) from Redis cache
 */
export const redisDel = async (keyOrPattern) => {
  try {
    if (!isRedisConnected) return false;
    const client = getRedisClient();
    if (!client) return false;
    if (keyOrPattern.includes('*')) {
      const keys = await client.keys(keyOrPattern);
      if (keys.length > 0) {
        await client.del(...keys);
      }
    } else {
      await client.del(keyOrPattern);
    }
    return true;
  } catch (err) {
    return false;
  }
};

export default initRedis;
