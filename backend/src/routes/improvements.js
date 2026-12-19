import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { create, list } from '../controllers/improvementController.js';

const router = Router();
router.use(authenticate);
router.get('/', list);
router.post('/', requireRole('admin', 'editor'), create);

export default router;