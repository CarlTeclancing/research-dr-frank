import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage      from './pages/HomePage';
import AboutPage     from './pages/AboutPage';
import ResearchPage  from './pages/ResearchPage';
import PostDetailPage from './pages/PostDetailPage';
import ServicesPage  from './pages/ServicesPage';
import ContactPage   from './pages/ContactPage';
import ResearchersListPage from './pages/ResearchersListPage';
import ResearcherProfilePage from './pages/ResearcherProfilePage';
import LoginPage         from './dashboard/LoginPage';
import PasswordResetPage from './dashboard/PasswordResetPage';
import DashboardHome     from './dashboard/DashboardHome';
import PostsListPage     from './dashboard/PostsListPage';
import PostFormPage      from './dashboard/PostFormPage';
import PagesEditorPage   from './dashboard/PagesEditorPage';
import TeamManagementPage from './dashboard/TeamManagementPage';
import ResearcherManagementPage from './dashboard/ResearcherManagementPage';
import MessagesPage from './dashboard/MessagesPage';
import AdminManagementPage from './dashboard/AdminManagementPage';
import ActivitiesPage from './dashboard/ActivitiesPage';
import ActivityFormPage from './dashboard/ActivityFormPage';
import ActivitiesPages from './pages/ActivitiesPage';
import ActivityDetailPage from './pages/ActivityDetailPage';
import ActivityImagesPage from './dashboard/ActivityImagesPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/activities" element={<ActivitiesPages />} />
          <Route path="/activities/:slug" element={<ActivityDetailPage />} />
          <Route path="/research" element={<ResearchPage />} />
          <Route path="/posts/:id" element={<PostDetailPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/researchers" element={<ResearchersListPage />} />
          <Route path="/researcher/:id" element={<ResearcherProfilePage />} />

          <Route path="/dashboard/login" element={<LoginPage />} />
          <Route
            path="/dashboard/reset-password"
            element={<PasswordResetPage />}
          />
          <Route
            path="/dashboard/reset-password/:code"
            element={<PasswordResetPage />}
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardHome />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/posts"
            element={
              <ProtectedRoute allowedPermissions={['manage_posts']}>
                <PostsListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/posts/new"
            element={
              <ProtectedRoute allowedPermissions={['manage_posts']}>
                <PostFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/posts/edit/:id"
            element={
              <ProtectedRoute allowedPermissions={['manage_posts']}>
                <PostFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/admins"
            element={
              <ProtectedRoute allowedPermissions={['manage_staff']}>
                <AdminManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/pages"
            element={
              <ProtectedRoute allowedPermissions={['manage_pages']}>
                <PagesEditorPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/team"
            element={
              <ProtectedRoute allowedPermissions={['manage_team']}>
                <TeamManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/researchers"
            element={
              <ProtectedRoute allowedPermissions={['manage_researchers']}>
                <ResearcherManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/activities/:id/images"
            element={
              <ProtectedRoute allowedPermissions={['manage_activities']}>
                <ActivityImagesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/activities"
            element={
              <ProtectedRoute allowedPermissions={['manage_activities']}>
                <ActivitiesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/activities/new"
            element={
              <ProtectedRoute allowedPermissions={['manage_activities']}>
                <ActivityFormPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/activities/edit/:id"
            element={
              <ProtectedRoute allowedPermissions={['manage_activities']}>
                <ActivityFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/messages"
            element={
              <ProtectedRoute allowedPermissions={['manage_messages']}>
                <MessagesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/*"
            element={<Navigate to="/dashboard" replace />}
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-6"
      style={{ background: 'linear-gradient(160deg, #f0fdf4, #f7fff8)' }}>
      <div className="dot-bg absolute inset-0 opacity-50" />
      <div className="relative z-10">
        <div className="font-display font-black mb-4 gradient-text" style={{ fontSize: 'clamp(5rem,15vw,10rem)', lineHeight: 1 }}>404</div>
        <h1 className="font-display font-bold text-2xl mb-3" style={{ color: '#14532d' }}>Page Not Found</h1>
        <p className="mb-8" style={{ color: '#64748b' }}>The page you're looking for doesn't exist or has been moved.</p>
        <a href="/" className="btn-primary">Back to Homepage</a>
      </div>
    </div>
  );
}
