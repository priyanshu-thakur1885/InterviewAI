import { Router } from 'express';
import * as resumeController from '../controllers/resume.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { uploadResume } from '../middlewares/upload.middleware';

const router = Router();

router.use(authenticate);

router.post('/upload', uploadResume.single('resume'), resumeController.upload);
router.get('/', resumeController.list);
router.delete('/:id', resumeController.remove);

export default router;
