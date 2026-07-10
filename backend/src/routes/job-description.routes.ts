import { Router } from 'express';
import * as controller from '../controllers/job-description.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  createJobDescriptionSchema,
  updateJobDescriptionSchema,
  jobMatchSchema,
} from '../validators/job-description.validator';

const router = Router();

router.use(authenticate);

router.post('/', validate(createJobDescriptionSchema), controller.create);
router.get('/', controller.list);
router.post('/match', validate(jobMatchSchema), controller.match);
router.get('/match/:matchId', controller.getMatch);
router.get('/:id', controller.getById);
router.put('/:id', validate(updateJobDescriptionSchema), controller.update);
router.put('/:id/replace', validate(createJobDescriptionSchema), controller.replace);
router.delete('/:id', controller.remove);

export default router;
