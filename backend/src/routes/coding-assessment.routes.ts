import { Router } from 'express';
import * as controller from '../controllers/coding-assessment.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  generateCodingAssessmentSchema,
  submitCodingSolutionSchema,
} from '../validators/coding.validator';

const router = Router();

router.use(authenticate);

router.post('/generate', validate(generateCodingAssessmentSchema), controller.generate);
router.post('/submit', validate(submitCodingSolutionSchema), controller.submit);
router.get('/history', controller.history);
router.get('/:id', controller.getById);

export default router;
