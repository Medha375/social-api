import Like from './like.model.js';
import Post from '../posts/post.model.js';
import Comment from '../comments/comment.model.js';

const getTargetModel = (targetType) => {
  return targetType === 'post' ? Post : Comment;
};

// POST /posts/:postId/like or /comments/:commentId/like
export const likeTarget = (targetType) => async (req, res, next) => {
  try {
    const targetId = targetType === 'post' ? req.params.postId : req.params.commentId;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }

    // Check target exists
    const TargetModel = getTargetModel(targetType);
    const target = await TargetModel.findOne({ _id: targetId, appId: req.appId });
    if (!target) {
      return res.status(404).json({ error: `${targetType} not found` });
    }

    // Create like
    await Like.create({ appId: req.appId, userId, targetId, targetType });

    // Increment like count
    await TargetModel.findByIdAndUpdate(targetId, { $inc: { likeCount: 1 } });

    res.status(201).json({ message: `${targetType} liked successfully` });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Already liked' });
    }
    next(err);
  }
};

// DELETE /posts/:postId/like or /comments/:commentId/like
export const unlikeTarget = (targetType) => async (req, res, next) => {
  try {
    const targetId = targetType === 'post' ? req.params.postId : req.params.commentId;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }

    const like = await Like.findOneAndDelete({ 
      appId: req.appId, 
      userId, 
      targetId, 
      targetType 
    });

    if (!like) {
      return res.status(404).json({ error: 'Like not found' });
    }

    // Decrement like count
    const TargetModel = getTargetModel(targetType);
    await TargetModel.findByIdAndUpdate(targetId, { $inc: { likeCount: -1 } });

    res.json({ message: `${targetType} unliked successfully` });
  } catch (err) {
    next(err);
  }
};