import { Router } from 'express';
import { registerApp, getToken } from './auth.controller.js';
import validate from '../../middleware/validate.js';
import { registerAppSchema, getTokenSchema } from '../../utils/validation.js';

const router = Router();

router.post('/apps', validate(registerAppSchema), registerApp);
router.post('/token', validate(getTokenSchema), getToken);

export default router;