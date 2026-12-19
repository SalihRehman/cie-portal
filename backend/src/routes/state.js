import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { history, validate } from '../controllers/stateController.js';

const router = Router();
router.use(authenticate);
router.post('/validate', requireRole('admin', 'editor'), validate);
router.get('/history/:id', history);

export default router;