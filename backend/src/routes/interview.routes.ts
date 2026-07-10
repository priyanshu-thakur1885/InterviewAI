import { Router } from 'express';
import * as interviewController from '../controllers/interview.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  createInterviewSchema,
  submitAnswerSchema,
} from '../validators/user.validator';

const router = Router();

router.use(authenticate);

router.post('/', validate(createInterviewSchema), interviewController.create);
router.get('/', interviewController.list);
router.get('/:id', interviewController.getById);
router.post('/:id/answers', validate(submitAnswerSchema), interviewController.submitAnswer);
router.get('/:id/feedback', interviewController.getFeedback);

export default router;
