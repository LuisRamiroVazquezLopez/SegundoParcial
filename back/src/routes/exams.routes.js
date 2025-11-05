import { Router } from 'express';
import { start, submit } from '../controllers/exams.controller.js';
import { authRequired } from '../middleware/authRequired.js';

const router = Router();

router.post('/start', authRequired, start);
router.post('/submit', authRequired, submit);

export default router;
