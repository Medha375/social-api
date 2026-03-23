import { Router } from 'express';
import authMiddleware from '../../middleware/auth.js';
import { likeTarget, unlikeTarget } from './like.controller.js';

const router = Router();
router.use(authMiddleware);

router.post('/posts/:postId/like', likeTarget('post'));
router.delete('/posts/:postId/like', unlikeTarget('post'));
router.post('/comments/:commentId/like', likeTarget('comment'));
router.delete('/comments/:commentId/like', unlikeTarget('comment'));

export default router;