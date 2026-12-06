import React from 'react';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { NavigationProvider, useNavigation } from './hooks/useNavigation';
import { MainLayout } from './layouts/MainLayout';
// Tách chunk theo trang: học sinh chỉ tải trang đang mở, không tải cả cổng giáo viên/quản trị
const LandingPage = React.lazy(() => import('./pages/LandingPage').then(m => ({ default: m.LandingPage })));
const LoginPage = React.lazy(() => import('./pages/LoginPage').then(m => ({ default: m.LoginPage })));
const RegisterPage = React.lazy(() => import('./pages/RegisterPage').then(m => ({ default: m.RegisterPage })));
const StudentDashboard = React.lazy(() => import('./pages/student/StudentDashboard').then(m => ({ default: m.StudentDashboard })));
const TeacherDashboard = React.lazy(() => import('./pages/teacher/TeacherDashboard').then(m => ({ default: m.TeacherDashboard })));
const AdminDashboard = React.lazy(() => import('./pages/admin/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const KnowledgeMapPage = React.lazy(() => import('./pages/topics/KnowledgeMapPage').then(m => ({ default: m.KnowledgeMapPage })));
const TopicDetailPage = React.lazy(() => import('./pages/topics/TopicDetailPage').then(m => ({ default: m.TopicDetailPage })));
const EnglishBioPage = React.lazy(() => import('./pages/english-bio/EnglishBioPage').then(m => ({ default: m.EnglishBioPage })));
const BioBotPage = React.lazy(() => import('./pages/ai-tutor/BioBotPage').then(m => ({ default: m.BioBotPage })));
const ChallengesPage = React.lazy(() => import('./pages/challenges/ChallengesPage').then(m => ({ default: m.ChallengesPage })));
const StudentAssignmentsSection = React.lazy(() =>
  import('./pages/student/components/StudentAssignmentsSection').then(m => ({ default: m.StudentAssignmentsSection }))
);

const AppRouter: React.FC = () => {
  const { currentView } = useNavigation();
  const { user, role } = useAuth();

  const renderView = () => {
    switch (currentView) {
      case 'landing':
        return <LandingPage />;
      case 'login':
        return <LoginPage />;
      case 'register':
        return <RegisterPage />;
      case 'student_dashboard':
        return user ? <StudentDashboard /> : <LoginPage />;
      case 'teacher_dashboard':
        return user && (role === 'teacher' || role === 'admin') ? <TeacherDashboard /> : <LoginPage />;
      case 'admin_dashboard':
        return user && role === 'admin' ? <AdminDashboard /> : <LoginPage />;
      case 'knowledge_map':
        return <KnowledgeMapPage />;
      case 'topic_detail':
        return <TopicDetailPage />;
      case 'english_bio':
        return <EnglishBioPage />;
      case 'bio_bot':
        return <BioBotPage />;
      case 'challenges':
      case 'live_battle':
        return <ChallengesPage />;
      case 'student_assignments':
        if (!user) return <LoginPage />;
        return (
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
            <StudentAssignmentsSection />
          </div>
        );
      default:
        return <LandingPage />;
    }
  };

  // Các trang thiết kế giao diện tối được đặt trên nền tối riêng
  const DARK_VIEWS = ['bio_bot', 'english_bio', 'teacher_dashboard', 'student_dashboard', 'admin_dashboard'];
  const view = renderView();
  return (
    <MainLayout>
      <React.Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm font-semibold text-slate-500">
            Đang tải trang…
          </div>
        }
      >
        {DARK_VIEWS.includes(currentView) ? <div className="bg-slate-950 min-h-[calc(100vh-4rem)]">{view}</div> : view}
      </React.Suspense>
    </MainLayout>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <NavigationProvider>
        <AppRouter />
      </NavigationProvider>
    </AuthProvider>
  );
}
