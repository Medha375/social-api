import { Router } from 'express';
import authMiddleware from '../../middleware/auth.js';
import validate from '../../middleware/validate.js';
import { addCommentSchema } from '../../utils/validation.js';
import { addComment, getComments, deleteComment } from './comment.controller.js';

const router = Router();

router.use(authMiddleware);

router.post('/posts/:postId/comments', validate(addCommentSchema), addComment);
router.get('/posts/:postId/comments', getComments);
router.delete('/comments/:commentId', deleteComment);

export default router;