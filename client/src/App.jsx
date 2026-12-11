import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PortfolioProvider } from './context/PortfolioContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { AdminLayout } from './components/layout/AdminLayout';

// Public pages
import { HomePage } from './pages/public/HomePage';
import { ProjectsPage } from './pages/public/ProjectsPage';
import { ProjectDetailPage } from './pages/public/ProjectDetailPage';
import { AboutPage } from './pages/public/AboutPage';
import { SkillsPage } from './pages/public/SkillsPage';
import { ExperiencePage } from './pages/public/ExperiencePage';
import { ContactPage } from './pages/public/ContactPage';
import { BlogListPage } from './pages/public/BlogListPage';
import { BlogDetailPage } from './pages/public/BlogDetailPage';
import { NotFoundPage } from './pages/public/NotFoundPage';

// Lazy-loaded admin bundle (keeps public initial bundle small)
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const ProfileEditorPage = lazy(() =>
  import('./pages/admin/ProfileEditorPage').then((m) => ({ default: m.ProfileEditorPage }))
);
const ProjectsManagerPage = lazy(() =>
  import('./pages/admin/ProjectsManagerPage').then((m) => ({ default: m.ProjectsManagerPage }))
);
const ContentManagerPage = lazy(() =>
  import('./pages/admin/ContentManagerPage').then((m) => ({ default: m.ContentManagerPage }))
);

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-page)] text-sm text-[var(--text-secondary)]">
        Verifying session...
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}

function AdminFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-page)] text-sm text-[var(--text-secondary)]">
      Loading admin workspace...
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <PortfolioProvider>
            <Suspense fallback={<AdminFallback />}>
              <Routes>
                {/* Public Routes */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/projects" element={<ProjectsPage />} />
                  <Route path="/projects/:slug" element={<ProjectDetailPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/skills" element={<SkillsPage />} />
                  <Route path="/experience" element={<ExperiencePage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/blog" element={<BlogListPage />} />
                  <Route path="/blog/:slug" element={<BlogDetailPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>

                {/* Admin Login */}
                <Route path="/admin/login" element={<AdminLoginPage />} />

                {/* Protected Admin Routes */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute>
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<AdminDashboardPage />} />
                  <Route path="profile" element={<ProfileEditorPage />} />
                  <Route path="projects" element={<ProjectsManagerPage />} />
                  <Route path="content" element={<ContentManagerPage />} />
                </Route>
              </Routes>
            </Suspense>
          </PortfolioProvider>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
