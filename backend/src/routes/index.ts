import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import dashboardRoutes from './dashboard.routes';
import resumeRoutes from './resume.routes';
import resumeProfileRoutes from './resume-profile.routes';
import jobDescriptionRoutes from './job-description.routes';
import interviewRoutes from './interview.routes';
import technicalInterviewRoutes from './technical-interview.routes';
import codingAssessmentRoutes from './coding-assessment.routes';
import voiceInterviewRoutes from './voice-interview.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'InterviewAI API is running' });
});

router.use('/auth', authRoutes);
router.use('/user', userRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/resumes', resumeRoutes);
router.use('/resume', resumeProfileRoutes);
router.use('/job-description', jobDescriptionRoutes);
router.use('/interviews', interviewRoutes);
router.use('/interview', technicalInterviewRoutes);
router.use('/coding', codingAssessmentRoutes);
router.use('/voice', voiceInterviewRoutes);

export default router;
