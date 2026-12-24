import React from 'react';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { NavigationProvider, useNavigation, type AppView } from './hooks/useNavigation';
import { MainLayout } from './layouts/MainLayout';
import { ErrorBoundary } from './components/ErrorBoundary';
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
const ModelSourcesPage = React.lazy(() => import('./pages/ModelSourcesPage').then(m => ({ default: m.ModelSourcesPage })));
const ChallengesPage = React.lazy(() => import('./pages/challenges/ChallengesPage').then(m => ({ default: m.ChallengesPage })));
const StudentAssignmentsSection = React.lazy(() =>
  import('./pages/student/components/StudentAssignmentsSection').then(m => ({ default: m.StudentAssignmentsSection }))
);

const TEN_TRANG: Partial<Record<AppView, string>> = {
  login: 'Đăng nhập', register: 'Đăng kí', student_dashboard: 'Việc học của em', teacher_dashboard: 'Bảng điều khiển giáo viên',
  admin_dashboard: 'Quản trị', knowledge_map: 'Bài học', english_bio: 'Thuật ngữ Sinh học tiếng Anh', bio_bot: 'Hỏi Bio-Bot',
  challenges: 'Đấu trường', live_battle: 'Đấu trường', student_assignments: 'Bài tập được giao', model_sources: 'Nguồn mô hình 3D',
};

const Cho: React.FC<{ chu: string }> = ({ chu }) => <p role="status" className="khung min-h-[60vh] py-16 text-slate-600">{chu}</p>;

const AppRouter: React.FC = () => {
  const { currentView } = useNavigation();
  const { user, role, authLoading } = useAuth();
  // Trang bài học tự đặt tên theo bài
  React.useEffect(() => {
    if (currentView === 'topic_detail') return;
    const t = TEN_TRANG[currentView];
    document.title = t ? `${t} | BIOGEN` : 'BIOGEN – Sinh học 10, 11, 12 bằng mô hình 3D';
  }, [currentView]);

  const loadingGate = <Cho chu="Đang kiểm tra đăng nhập…" />;
  const renderView = () => {
    switch (currentView) {
      case 'landing':
        return <LandingPage />;
      case 'login':
        return <LoginPage />;
      case 'register':
        return <RegisterPage />;
      case 'student_dashboard':
        return user ? <StudentDashboard /> : authLoading ? loadingGate : <LoginPage />;
      case 'teacher_dashboard':
        return user && (role === 'teacher' || role === 'admin') ? <TeacherDashboard /> : authLoading ? loadingGate : <LoginPage />;
      case 'admin_dashboard':
        return user && role === 'admin' ? <AdminDashboard /> : authLoading ? loadingGate : <LoginPage />;
      case 'knowledge_map':
        return <KnowledgeMapPage />;
      case 'topic_detail':
        return <TopicDetailPage />;
      case 'english_bio':
        return <EnglishBioPage />;
      case 'model_sources':
        return <ModelSourcesPage />;
      case 'bio_bot':
        return <BioBotPage />;
      case 'challenges':
      case 'live_battle':
        return <ChallengesPage />;
      case 'student_assignments':
        if (!user) return authLoading ? loadingGate : <LoginPage />;
        return (
          <div className="khung pb-16 pt-8 lg:pt-12">
            <StudentAssignmentsSection />
          </div>
        );
      default:
        return <LandingPage />;
    }
  };

  const view = renderView();
  return (
    <MainLayout>
      <ErrorBoundary label="Trang này">
      <React.Suspense
        fallback={<Cho chu="Đang mở trang…" />}
      >
        {view}
      </React.Suspense>
      </ErrorBoundary>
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
