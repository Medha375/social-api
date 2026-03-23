import User from './user.model.js';
import Follow from './follow.model.js';

// POST /users — create a user
export const createUser = async (req, res, next) => {
  try {
    const { username, displayName, bio, avatarUrl } = req.body;

    if (!username || !displayName) {
      return res.status(400).json({ error: 'username and displayName are required' });
    }

    const user = await User.create({
      appId: req.appId,
      username,
      displayName,
      bio,
      avatarUrl,
    });

    res.status(201).json(user);
  } catch (err) {
    // Duplicate username within same app
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Username already exists' });
    }
    next(err);
  }
};

// GET /users/:username — get user profile
export const getUser = async (req, res, next) => {
  try {
    const user = await User.findOne({ 
      appId: req.appId, 
      username: req.params.username 
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (err) {
    next(err);
  }
};

// PATCH /users/:userId — update user profile
export const updateUser = async (req, res, next) => {
  try {
    const { displayName, bio, avatarUrl } = req.body;

    const user = await User.findOneAndUpdate(
      { _id: req.params.userId, appId: req.appId },
      { displayName, bio, avatarUrl },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (err) {
    next(err);
  }
};

// DELETE /users/:userId — delete user
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findOneAndDelete({ 
      _id: req.params.userId, 
      appId: req.appId 
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// POST /users/:userId/follow — follow a user
export const followUser = async (req, res, next) => {
  try {
    const followingId = req.params.userId;
    const followerId = req.body.followerId;

    if (!followerId) {
      return res.status(400).json({ error: 'followerId is required' });
    }

    if (followerId === followingId) {
      return res.status(400).json({ error: 'You cannot follow yourself' });
    }

    // Check both users exist
    const [follower, following] = await Promise.all([
      User.findOne({ _id: followerId, appId: req.appId }),
      User.findOne({ _id: followingId, appId: req.appId }),
    ]);

    if (!follower || !following) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Create follow relationship
    await Follow.create({ appId: req.appId, followerId, followingId });

    // Update counts
    await Promise.all([
      User.findByIdAndUpdate(followerId, { $inc: { followingCount: 1 } }),
      User.findByIdAndUpdate(followingId, { $inc: { followerCount: 1 } }),
    ]);

    res.status(201).json({ message: 'Followed successfully' });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Already following this user' });
    }
    next(err);
  }
};

// DELETE /users/:userId/follow — unfollow a user
export const unfollowUser = async (req, res, next) => {
  try {
    const followingId = req.params.userId;
    const followerId = req.body.followerId;

    if (!followerId) {
      return res.status(400).json({ error: 'followerId is required' });
    }

    const follow = await Follow.findOneAndDelete({ 
      appId: req.appId, 
      followerId, 
      followingId 
    });

    if (!follow) {
      return res.status(404).json({ error: 'Follow relationship not found' });
    }

    // Update counts
    await Promise.all([
      User.findByIdAndUpdate(followerId, { $inc: { followingCount: -1 } }),
      User.findByIdAndUpdate(followingId, { $inc: { followerCount: -1 } }),
    ]);

    res.json({ message: 'Unfollowed successfully' });
  } catch (err) {
    next(err);
  }
};

// GET /users/:userId/followers — list followers
export const getFollowers = async (req, res, next) => {
  try {
    const follows = await Follow.find({ 
      appId: req.appId,
      followingId: req.params.userId 
    }).populate('followerId', 'username displayName avatarUrl');

    const followers = follows.map(f => f.followerId);
    res.json(followers);
  } catch (err) {
    next(err);
  }
};

// GET /users/:userId/following — list following
export const getFollowing = async (req, res, next) => {
  try {
    const follows = await Follow.find({ 
      appId: req.appId,
      followerId: req.params.userId 
    }).populate('followingId', 'username displayName avatarUrl');

    const following = follows.map(f => f.followingId);
    res.json(following);
  } catch (err) {
    next(err);
  }
};