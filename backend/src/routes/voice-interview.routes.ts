import { Router } from 'express';
import * as controller from '../controllers/voice-interview.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  startVoiceInterviewSchema,
  submitVoiceAnswerSchema,
  endVoiceInterviewSchema,
} from '../validators/voice.validator';

const router = Router();

router.use(authenticate);

router.post('/start', validate(startVoiceInterviewSchema), controller.start);
router.post('/answer', validate(submitVoiceAnswerSchema), controller.answer);
router.post('/end', validate(endVoiceInterviewSchema), controller.end);
router.get('/history', controller.history);
router.get('/:id/token', controller.getLiveKitToken);
router.get('/:id', controller.getById);

export default router;
