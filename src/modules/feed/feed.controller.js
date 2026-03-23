import Post from '../posts/post.model.js';
import Follow from '../users/follow.model.js';
import redis from '../../config/redis.js';
import { getPagination, paginatedResponse } from '../../utils/pagination.js';

export const getFeed = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { page, limit, skip } = getPagination(req.query);
    const cacheKey = `feed:${userId}:${page}`;

    // Check Redis cache first
    const cached = await redis.get(cacheKey);
    if (cached) {
      return res.json({ source: 'cache', ...JSON.parse(cached) });
    }

    // Get all users that userId is following
    const follows = await Follow.find({ 
      followerId: userId, 
      appId: req.appId 
    });

    const followingIds = follows.map(f => f.followingId);
    followingIds.push(userId);

    const total = await Post.countDocuments({ 
      authorId: { $in: followingIds }, 
      appId: req.appId 
    });

    const posts = await Post.find({ 
      authorId: { $in: followingIds },
      appId: req.appId
    })
    .populate('authorId', 'username displayName avatarUrl')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

    const response = paginatedResponse(posts, total, page, limit);

    // Cache for 5 minutes
    await redis.set(cacheKey, JSON.stringify(response), 'EX', 300);

    res.json({ source: 'database', ...response });
  } catch (err) {
    next(err);
  }
};

