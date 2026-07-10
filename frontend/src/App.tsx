import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/contexts/AuthContext';
import { ProtectedRoute, PublicRoute } from '@/components/ProtectedRoute';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { LandingPage } from '@/pages/LandingPage';
import { LoginPage } from '@/pages/LoginPage';
import { SignupPage } from '@/pages/SignupPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { NewInterviewPage } from '@/pages/NewInterviewPage';
import { InterviewsPage } from '@/pages/InterviewsPage';
import { ResumeUploadPage } from '@/pages/ResumeUploadPage';
import { ResumeHistoryPage } from '@/pages/ResumeHistoryPage';
import { ResumeDetailsPage } from '@/pages/ResumeDetailsPage';
import { ResumeAnalysisPage } from '@/pages/ResumeAnalysisPage';
import { JobDescriptionPage } from '@/pages/JobDescriptionPage';
import { MatchResultPage } from '@/pages/MatchResultPage';
import { InterviewDetailPage } from '@/pages/InterviewDetailPage';
import { TechnicalInterviewSetupPage } from '@/pages/TechnicalInterviewSetupPage';
import { TechnicalInterviewSessionPage } from '@/pages/TechnicalInterviewSessionPage';
import { TechnicalInterviewResultPage } from '@/pages/TechnicalInterviewResultPage';
import { CodingAssessmentSetupPage } from '@/pages/CodingAssessmentSetupPage';
import { CodingAssessmentSessionPage } from '@/pages/CodingAssessmentSessionPage';
import { CodingAssessmentResultPage } from '@/pages/CodingAssessmentResultPage';
import { VoiceInterviewSetupPage } from '@/pages/VoiceInterviewSetupPage';
import { VoiceInterviewSessionPage } from '@/pages/VoiceInterviewSessionPage';
import { VoiceInterviewResultPage } from '@/pages/VoiceInterviewResultPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30000,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />

            <Route element={<PublicRoute />}>
              <Route element={<AuthLayout />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
              </Route>
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/interviews" element={<InterviewsPage />} />
                <Route path="/interviews/:id" element={<InterviewDetailPage />} />
                <Route path="/interview/new" element={<NewInterviewPage />} />
                <Route path="/interview/assessment" element={<TechnicalInterviewSetupPage />} />
                <Route path="/interview/assessment/:id" element={<TechnicalInterviewSessionPage />} />
                <Route path="/interview/assessment/:id/result" element={<TechnicalInterviewResultPage />} />
                <Route path="/coding/assessment" element={<CodingAssessmentSetupPage />} />
                <Route path="/coding/assessment/:id" element={<CodingAssessmentSessionPage />} />
                <Route path="/coding/assessment/:id/result" element={<CodingAssessmentResultPage />} />
                <Route path="/voice/interview" element={<VoiceInterviewSetupPage />} />
                <Route path="/voice/interview/:id" element={<VoiceInterviewSessionPage />} />
                <Route path="/voice/interview/:id/result" element={<VoiceInterviewResultPage />} />
                <Route path="/resume/upload" element={<ResumeUploadPage />} />
                <Route path="/resume/history" element={<ResumeHistoryPage />} />
                <Route path="/resume/:id/analysis" element={<ResumeAnalysisPage />} />
                <Route path="/resume/:id" element={<ResumeDetailsPage />} />
                <Route path="/job-description" element={<JobDescriptionPage />} />
                <Route path="/match/:matchId" element={<MatchResultPage />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
