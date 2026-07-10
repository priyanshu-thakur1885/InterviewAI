import { Router } from 'express';
import * as controller from '../controllers/technical-interview.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  generateInterviewSchema,
  submitInterviewAnswerSchema,
} from '../validators/interview.validator';

const router = Router();

router.use(authenticate);

router.post('/generate', validate(generateInterviewSchema), controller.generate);
router.post('/answer', validate(submitInterviewAnswerSchema), controller.submitAnswer);
router.get('/history', controller.history);
router.get('/:id', controller.getById);

export default router;
