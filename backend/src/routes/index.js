import { Router } from 'express';
import health from './health.js';
import auth from './auth.js';
import defects from './defects.js';
import improvements from './improvements.js';
import quality from './quality.js';
import state from './state.js';
import gates from './gates.js';

const router = Router();
router.use('/health', health);
router.use('/auth', auth);
router.use('/defects', defects);
router.use('/improvements', improvements);
router.use('/quality', quality);
router.use('/state', state);
router.use('/gates', gates);

export default router;