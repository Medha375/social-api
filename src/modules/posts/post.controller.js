import Post from './post.model.js';
import User from '../users/user.model.js';
import Follow from '../users/follow.model.js';
import redis from '../../config/redis.js';

// POST /posts — create a post
export const createPost = async (req, res, next) => {
  try {
    const { text, authorId } = req.body;

    if (!authorId) {
      return res.status(400).json({ error: 'authorId is required' });
    }

    if (!text && (!req.files || req.files.length === 0)) {
      return res.status(400).json({ error: 'Post must have text or media' });
    }

    const author = await User.findOne({ _id: authorId, appId: req.appId });
    if (!author) {
      return res.status(404).json({ error: 'Author not found' });
    }

    const mediaUrls = req.files ? req.files.map(file => file.path) : [];

    const post = await Post.create({
      appId: req.appId,
      authorId,
      text,
      mediaUrls,
    });

    // Invalidate feed cache for all followers
    const followers = await Follow.find({ followingId: authorId });
    const cacheKeys = followers.map(f => `feed:${f.followerId}`);
    cacheKeys.push(`feed:${authorId}`);

    if (cacheKeys.length > 0) {
      await redis.del(...cacheKeys);
    }

    res.status(201).json(post);
  } catch (err) {
    next(err);
  }
};

// GET /posts/:postId — get a single post
export const getPost = async (req, res, next) => {
  try {
    const post = await Post.findOne({ 
      _id: req.params.postId, 
      appId: req.appId 
    }).populate('authorId', 'username displayName avatarUrl');

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    res.json(post);
  } catch (err) {
    next(err);
  }
};

// DELETE /posts/:postId — delete a post
export const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findOneAndDelete({ 
      _id: req.params.postId, 
      appId: req.appId 
    });

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    res.json({ message: 'Post deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// GET /users/:userId/posts — get all posts by a user
export const getUserPosts = async (req, res, next) => {
  try {
    const posts = await Post.find({ 
      authorId: req.params.userId, 
      appId: req.appId 
    })
    .populate('authorId', 'username displayName avatarUrl')
    .sort({ createdAt: -1 });

    res.json(posts);
  } catch (err) {
    next(err);
  }
};