import { Router } from 'express';
import { list, time, pay, downloadPdf } from '../controllers/certs.controller.js';
import { authRequired } from '../middleware/authRequired.js';

const router = Router();

router.post('/list', list);
router.post('/time', time);
router.post('/pay', authRequired, pay);
router.post('/attempt/:attemptId/pdf', authRequired, downloadPdf);

export default router;
