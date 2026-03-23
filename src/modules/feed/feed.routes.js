import { Router } from 'express';
import authMiddleware from '../../middleware/auth.js';
import { getFeed } from './feed.controller.js';

const router = Router();

router.use(authMiddleware);

router.get('/:userId/feed', getFeed);

export default router;