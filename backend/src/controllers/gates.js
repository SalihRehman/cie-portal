import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { detail, evaluate, overview } from '../controllers/gateController.js';

const router = Router();
router.use(authenticate);
router.get('/', overview);
router.get('/:stage', detail);
router.post('/:stage/evaluate', requireRole('admin', 'editor'), evaluate);

export default router;