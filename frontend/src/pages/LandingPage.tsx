import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  Brain,
  FileText,
  BarChart3,
  MessageSquare,
  ArrowRight,
} from 'lucide-react';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-gray-200">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <span className="text-xl font-bold text-blue-600">InterviewAI</span>
          <div className="flex gap-2">
            <Button variant="ghost" asChild>
              <Link to="/login">Login</Link>
            </Button>
            <Button asChild>
              <Link to="/signup">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
          Ace Your Next Technical Interview
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600">
          InterviewAI helps you prepare with personalized AI-powered mock interviews,
          instant feedback, and performance analytics tailored to your resume and target role.
        </p>
        <div className="mt-10 flex justify-center gap-4">
          <Button size="lg" asChild>
            <Link to="/signup">
              Start Practicing <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link to="/login">Sign In</Link>
          </Button>
        </div>
      </section>

      <section className="bg-gray-50 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold text-gray-900">
            Everything You Need to Succeed
          </h2>
          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: FileText,
                title: 'Upload Resume & JD',
                desc: 'Get questions tailored to your experience and target role.',
              },
              {
                icon: Brain,
                title: 'AI Interviews',
                desc: 'Practice with intelligent questions across technical and behavioral topics.',
              },
              {
                icon: MessageSquare,
                title: 'Instant Feedback',
                desc: 'Receive detailed scoring and actionable improvement suggestions.',
              },
              {
                icon: BarChart3,
                title: 'Track Progress',
                desc: 'Monitor your performance with analytics and interview history.',
              },
            ].map((feature) => (
              <div key={feature.title} className="rounded-lg bg-white p-6 shadow-sm">
                <feature.icon className="h-10 w-10 text-blue-600" />
                <h3 className="mt-4 text-lg font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm text-gray-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-gray-200 py-8 text-center text-sm text-gray-500">
        &copy; {new Date().getFullYear()} InterviewAI. All rights reserved.
      </footer>
    </div>
  );
}
