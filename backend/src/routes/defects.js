import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { defectSummary } from '../controllers/dashboardController.js';
import { create, get, list, taxonomy, updateStatus } from '../controllers/defectController.js';

const router = Router();
router.use(authenticate);
router.get('/taxonomy', taxonomy);
router.get('/summary', defectSummary);
router.get('/', list);
router.post('/', requireRole('admin', 'editor'), create);
router.get('/:id', get);
router.patch('/:id', requireRole('admin', 'editor'), updateStatus);

export default router;