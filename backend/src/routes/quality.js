import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { create, list } from '../controllers/metricController.js';

const router = Router();
router.use(authenticate);
router.get('/metrics', list);
router.post('/metrics', requireRole('admin', 'editor'), create);

export default router;