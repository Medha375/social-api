import Comment from './comment.model.js';
import Post from '../posts/post.model.js';
import User from '../users/user.model.js';

// POST /posts/:postId/comments — add a comment
export const addComment = async (req, res, next) => {
  try {
    const { authorId, text } = req.body;
    const { postId } = req.params;

    if (!authorId || !text) {
      return res.status(400).json({ error: 'authorId and text are required' });
    }

    // Check post exists
    const post = await Post.findOne({ _id: postId, appId: req.appId });
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Check author exists
    const author = await User.findOne({ _id: authorId, appId: req.appId });
    if (!author) {
      return res.status(404).json({ error: 'Author not found' });
    }

    const comment = await Comment.create({
      appId: req.appId,
      postId,
      authorId,
      text,
    });

    // Increment comment count on post
    await Post.findByIdAndUpdate(postId, { $inc: { commentCount: 1 } });

    res.status(201).json(comment);
  } catch (err) {
    next(err);
  }
};

// GET /posts/:postId/comments — get all comments on a post
export const getComments = async (req, res, next) => {
  try {
    const comments = await Comment.find({ 
      postId: req.params.postId, 
      appId: req.appId 
    })
    .populate('authorId', 'username displayName avatarUrl')
    .sort({ createdAt: -1 });

    res.json(comments);
  } catch (err) {
    next(err);
  }
};

// DELETE /comments/:commentId — delete a comment
export const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findOneAndDelete({ 
      _id: req.params.commentId, 
      appId: req.appId 
    });

    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    // Decrement comment count on post
    await Post.findByIdAndUpdate(comment.postId, { $inc: { commentCount: -1 } });

    res.json({ message: 'Comment deleted successfully' });
  } catch (err) {
    next(err);
  }
};