import { Router } from 'express';
import * as controller from '../controllers/resume-profile.controller';
import * as resumeController from '../controllers/resume.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { pdfUpload } from '../services/upload.service';
import { analyzeResumeSchema } from '../validators/resume-profile.validator';

const router = Router();

router.use(authenticate);

router.post('/upload', pdfUpload.single('resume'), controller.upload);
router.get('/', controller.list);
router.post('/analyze', validate(analyzeResumeSchema), resumeController.analyze);
router.post('/:id/analyze', resumeController.analyzeById);
router.get('/analysis/:analysisId', resumeController.getAnalysis);
router.get('/:id/download', controller.download);
router.get('/:id/analysis/history', resumeController.getAnalysisHistory);
router.get('/:id/analysis', resumeController.getLatestAnalysis);
router.get('/:id', controller.getById);
router.put('/:id/replace', pdfUpload.single('resume'), controller.replace);
router.delete('/:id', controller.remove);

export default router;
