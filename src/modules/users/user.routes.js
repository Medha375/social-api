import { Router } from 'express';
import authMiddleware from '../../middleware/auth.js';
import validate from '../../middleware/validate.js';
import { createUserSchema, updateUserSchema, followSchema } from '../../utils/validation.js';
import {
  createUser,
  getUser,
  updateUser,
  deleteUser,
  followUser,
  unfollowUser,
  getFollowers,
  getFollowing,
} from './user.controller.js';
import { getUserPosts } from '../posts/post.controller.js';

const router = Router();

router.use(authMiddleware);

router.post('/', validate(createUserSchema), createUser);
router.get('/:username', getUser);
router.patch('/:userId', validate(updateUserSchema), updateUser);
router.delete('/:userId', deleteUser);
router.post('/:userId/follow', validate(followSchema), followUser);
router.delete('/:userId/follow', unfollowUser);
router.get('/:userId/followers', getFollowers);
router.get('/:userId/following', getFollowing);
router.get('/:userId/posts', getUserPosts);

export default router;