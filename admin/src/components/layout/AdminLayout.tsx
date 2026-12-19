import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Contact,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelTop,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const SIDEBAR_STORAGE_KEY = 'brotherhood_admin_sidebar_collapsed';

const ADMIN_NAV = [
  { href: '/', label: 'Tổng quan', icon: LayoutDashboard },
  { href: '/dich-vu', label: 'Quản lý dịch vụ', icon: Briefcase },
  { href: '/su-kien', label: 'Quản lý sự kiện', icon: Calendar },
  { href: '/bai-viet', label: 'Quản lý bài viết', icon: FileText },
  { href: '/banner', label: 'Banner Trang chủ', icon: PanelTop },
  { href: '/media', label: 'Thư viện Media', icon: ImageIcon },
  { href: '/lien-he', label: 'Thông tin liên hệ', icon: Contact },
] as const;

export function AdminLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
    } catch {
      // ignore storage errors
    }
  }, [collapsed]);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  async function handleSignOut() {
    await signOut();
    navigate('/login');
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-cloud-white text-ink-black">
      {/* Sidebar */}
      <aside
        className={`w-full ${
          collapsed ? 'lg:w-20' : 'lg:w-64'
        } bg-deep-ocean-blue text-on-deep-ocean-blue shrink-0 border-b lg:border-b-0 lg:border-r border-dark-outline flex flex-col justify-between transition-[width] duration-200 ease-out`}
      >
        <div className="p-3 lg:p-4 flex flex-col gap-5">
          <div
            className={`flex items-center gap-1.5 ${
              collapsed ? 'justify-between lg:justify-center' : 'justify-between'
            }`}
          >
            <Link
              to="/"
              title="Brotherhood Admin"
              className={`flex items-center gap-2.5 min-w-0 ${
                collapsed ? 'lg:hidden' : ''
              }`}
            >
              <img
                src="/logo.jpg"
                alt="Logo Brotherhood Event"
                className="w-9 h-9 rounded object-cover border border-dark-outline shrink-0"
              />
              <div className="flex flex-col min-w-0">
                <span className="font-headline text-label-lg text-on-deep-ocean-blue truncate">
                  BROTHERHOOD
                </span>
                <span className="font-label text-label-sm uppercase text-fire-amber">
                  Admin CMS
                </span>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={collapsed ? 'Mở rộng thanh menu' : 'Thu gọn thanh menu'}
              title={collapsed ? 'Mở rộng thanh menu' : 'Thu gọn thanh menu'}
              className="hidden lg:inline-flex items-center justify-center w-7 h-7 rounded border border-dark-outline bg-dark-surface-alt/70 hover:bg-dark-surface-container text-dark-on-surface-variant hover:text-on-deep-ocean-blue transition-colors duration-state-change shrink-0"
            >
              {collapsed ? (
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded border border-dark-outline text-on-deep-ocean-blue"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          <nav
            aria-label="Điều hướng quản trị"
            className={`${mobileOpen ? 'flex' : 'hidden'} lg:flex flex-col gap-1`}
          >
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  title={item.label}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center ${
                    collapsed ? 'lg:justify-center lg:px-2' : 'px-3.5'
                  } gap-3 py-2.5 rounded font-label text-label-lg transition-colors duration-state-change ${
                    active
                      ? 'bg-dark-surface-container text-on-deep-ocean-blue border-l-2 border-fire-amber'
                      : 'text-dark-on-surface-variant hover:bg-dark-surface-alt hover:text-on-deep-ocean-blue'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className={`truncate ${collapsed ? 'lg:hidden' : ''}`}>
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:flex p-4 border-t border-dark-outline flex-col gap-3">
          <div className={`flex items-center gap-2.5 ${collapsed ? 'justify-center' : ''}`}>
            <div
              title={user?.email ?? 'Quản trị viên'}
              className="w-8 h-8 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center font-label text-label-md shrink-0"
            >
              QT
            </div>
            <div className={`flex flex-col min-w-0 ${collapsed ? 'hidden' : ''}`}>
              <span className="font-label text-label-md text-on-deep-ocean-blue">
                Quản trị viên
              </span>
              <span className="font-body text-body-sm text-dark-on-surface-variant truncate">
                {user?.email ?? ''}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            title="Đăng xuất"
            className={`w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded border border-dark-outline text-dark-on-surface-variant hover:bg-dark-surface-alt hover:text-on-deep-ocean-blue font-label text-label-md transition-colors duration-state-change`}
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className={collapsed ? 'hidden' : ''}>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Workspace (Full Width) */}
      <div className="flex-1 flex flex-col min-w-0 w-full">
        {user?.isDemoPreview ? (
          <div className="bg-amber-tint border-b border-fire-amber/40 px-6 py-2 text-ink-black font-body text-body-sm flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Chế độ xem trước giao diện:</strong> Chưa kết nối Supabase (`VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`). Dữ liệu hiển thị ở trạng thái trống.
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className="lg:hidden font-label text-label-md text-deep-ocean-blue underline"
            >
              Đăng xuất
            </button>
          </div>
        ) : null}
        <Outlet />
      </div>
    </div>
  );
}
