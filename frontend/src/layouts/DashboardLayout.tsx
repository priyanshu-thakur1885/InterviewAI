import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/dashboard" className="text-xl font-bold text-blue-600">
            InterviewAI
          </Link>
          <nav className="flex items-center gap-4">
            <Link to="/dashboard" className="text-sm text-gray-600 hover:text-gray-900">
              Dashboard
            </Link>
            <Link to="/resume/upload" className="text-sm text-gray-600 hover:text-gray-900">
              Resume
            </Link>
            <Link to="/job-description" className="text-sm text-gray-600 hover:text-gray-900">
              Job Description
            </Link>
            <Link to="/interviews" className="text-sm text-gray-600 hover:text-gray-900">
              Interviews
            </Link>
            <Link to="/voice/interview" className="text-sm text-gray-600 hover:text-gray-900">
              Voice Interview
            </Link>
            <Link to="/coding/assessment" className="text-sm text-gray-600 hover:text-gray-900">
              Coding OA
            </Link>
            <Link to="/interview/assessment" className="text-sm text-gray-600 hover:text-gray-900">
              AI Assessment
            </Link>
            <Link to="/interview/new" className="text-sm text-gray-600 hover:text-gray-900">
              New Interview
            </Link>
            <Link to="/profile" className="text-sm text-gray-600 hover:text-gray-900">
              Profile
            </Link>
            <span className="text-sm text-gray-500">
              {user?.firstName} {user?.lastName}
            </span>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
