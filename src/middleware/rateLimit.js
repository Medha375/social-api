import redis from '../config/redis.js';

const rateLimit = (maxRequests = 100, windowSeconds = 60) => {
  return async (req, res, next) => {
    try {
      const key = `ratelimit:${req.appId}`;

      // Increment request count
      const requests = await redis.incr(key);

      // Set expiry on first request
      if (requests === 1) {
        await redis.expire(key, windowSeconds);
      }

      // Add headers so developer knows their limit status
      res.setHeader('X-RateLimit-Limit', maxRequests);
      res.setHeader('X-RateLimit-Remaining', Math.max(0, maxRequests - requests));

      if (requests > maxRequests) {
        return res.status(429).json({ 
          error: 'Rate limit exceeded. Try again in a minute.' 
        });
      }

      next();
    } catch (err) {
      // If Redis fails, don't block the request
      next();
    }
  };
};

export default rateLimit;