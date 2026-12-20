import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { listUsers, patchUser } from '../controllers/adminController.js';

const router = Router();
router.use(authenticate, requireRole('admin'));
router.get('/users', listUsers);
router.patch('/users/:id', patchUser);

export default router;
