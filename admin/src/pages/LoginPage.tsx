import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Info, Lock, Mail } from 'lucide-react';
import {
  DEMO_ADMIN_EMAIL,
  DEMO_ADMIN_PASSWORD,
  useAuth,
} from '@/context/AuthContext';

export function LoginPage() {
  const { user, supabaseReady, signIn } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState(supabaseReady ? '' : DEMO_ADMIN_EMAIL);
  const [password, setPassword] = useState(supabaseReady ? '' : DEMO_ADMIN_PASSWORD);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await signIn(email, password);
    setSubmitting(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    navigate('/');
  }

  return (
    <div className="min-h-screen bg-deep-ocean-blue flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md bg-pure-white rounded border border-dark-outline p-8 flex flex-col gap-6 shadow-sm">
        <div className="flex items-center gap-3">
          <img
            src="/logo.jpg"
            alt="Logo Brotherhood Event"
            className="w-10 h-10 rounded-sm object-cover border border-border-gray"
          />
          <div>
            <h1 className="font-headline text-title-lg text-ink-black">
              Brotherhood Admin
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Đăng nhập hệ thống quản trị nội dung
            </p>
          </div>
        </div>

        {!supabaseReady ? (
          <div className="rounded border border-electric-blue/30 bg-primary-tint p-4 flex items-start gap-3 text-deep-ocean-blue">
            <Info className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="font-body text-body-sm flex flex-col gap-1">
              <p className="font-semibold">
                Chế độ xem trước giao diện (chưa kết nối Supabase)
              </p>
              <p>
                Tài khoản tạm đã được điền sẵn để bạn vào kiểm tra toàn bộ giao diện Admin:
              </p>
              <p className="font-mono text-label-sm">
                Email: {DEMO_ADMIN_EMAIL}
                <br />
                Mật khẩu: {DEMO_ADMIN_PASSWORD}
              </p>
            </div>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-ink-black">Email quản trị</span>
            <div className="relative flex items-center">
              <Mail
                className="w-4 h-4 text-muted-gray absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@company.vn"
                className="w-full pl-10 pr-4 py-2 rounded border border-border-gray bg-pure-white text-ink-black text-body-md focus:border-electric-blue focus:ring-2 focus:ring-primary-tint focus:outline-none"
              />
            </div>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-ink-black">Mật khẩu</span>
            <div className="relative flex items-center">
              <Lock
                className="w-4 h-4 text-muted-gray absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2 rounded border border-border-gray bg-pure-white text-ink-black text-body-md focus:border-electric-blue focus:ring-2 focus:ring-primary-tint focus:outline-none"
              />
            </div>
          </label>

          {error ? (
            <p role="alert" className="font-body text-body-sm text-flame-red">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-sm bg-light-secondary text-light-on-secondary hover:bg-deep-ocean-blue disabled:opacity-60 font-label text-label-lg transition-colors duration-state-change"
          >
            {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>
      </div>
    </div>
  );
}
