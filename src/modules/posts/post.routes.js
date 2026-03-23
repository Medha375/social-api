import { Router } from 'express';
import authMiddleware from '../../middleware/auth.js';
import { upload } from '../../config/cloudinary.js';
import validate from '../../middleware/validate.js';
import { createPostSchema } from '../../utils/validation.js';
import { createPost, getPost, deletePost } from './post.controller.js';

const router = Router();

router.use(authMiddleware);

router.post('/', upload.array('media', 5), validate(createPostSchema), createPost);
router.get('/:postId', getPost);
router.delete('/:postId', deletePost);

export default router;