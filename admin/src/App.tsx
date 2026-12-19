import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { LoginPage } from '@/pages/LoginPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { ServicesAdminPage } from '@/pages/ServicesAdminPage';
import { ServiceEditorPage } from '@/pages/ServiceEditorPage';
import { EventsAdminPage } from '@/pages/EventsAdminPage';
import { EventEditorPage } from '@/pages/EventEditorPage';
import { PostsAdminPage } from '@/pages/PostsAdminPage';
import { PostEditorPage } from '@/pages/PostEditorPage';
import { BannerAdminPage } from '@/pages/BannerAdminPage';
import { MediaAdminPage } from '@/pages/MediaAdminPage';
import { ContactsAdminPage } from '@/pages/ContactsAdminPage';

function ProtectedRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cloud-white text-ink-black font-body text-body-md">
        Đang kiểm tra phiên đăng nhập...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <AdminLayout />;
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoutes />}>
            <Route index element={<DashboardPage />} />
            <Route path="dich-vu" element={<ServicesAdminPage />} />
            <Route path="dich-vu/tao-moi" element={<ServiceEditorPage />} />
            <Route path="dich-vu/:id" element={<ServiceEditorPage />} />
            <Route path="su-kien" element={<EventsAdminPage />} />
            <Route path="su-kien/tao-moi" element={<EventEditorPage />} />
            <Route path="su-kien/:id" element={<EventEditorPage />} />
            <Route path="bai-viet" element={<PostsAdminPage />} />
            <Route path="bai-viet/tao-moi" element={<PostEditorPage />} />
            <Route path="bai-viet/:id" element={<PostEditorPage />} />
            <Route path="banner" element={<BannerAdminPage />} />
            <Route path="media" element={<MediaAdminPage />} />
            <Route path="lien-he" element={<ContactsAdminPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
