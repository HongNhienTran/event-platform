import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { getAdminSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';

const DEMO_SESSION_KEY = 'brotherhood_admin_demo_session';
export const DEMO_ADMIN_EMAIL = 'admin@brotherhood.local';
export const DEMO_ADMIN_PASSWORD = 'BrotherhoodDemo2026!';

interface AuthUser {
  email: string;
  isDemoPreview: boolean;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  supabaseReady: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const supabaseReady = isSupabaseConfigured();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const client = getAdminSupabaseClient();
    if (!client) {
      const saved = sessionStorage.getItem(DEMO_SESSION_KEY);
      if (saved) {
        setUser({ email: saved, isDemoPreview: true });
      }
      setLoading(false);
      return;
    }

    client.auth.getSession().then(({ data }) => {
      const email = data.session?.user?.email;
      setUser(email ? { email, isDemoPreview: false } : null);
      setLoading(false);
    });

    const { data: sub } = client.auth.onAuthStateChange((_event, session) => {
      const email = session?.user?.email;
      setUser(email ? { email, isDemoPreview: false } : null);
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  async function signIn(email: string, password: string): Promise<{ error: string | null }> {
    const client = getAdminSupabaseClient();
    if (!client) {
      if (email.trim() === DEMO_ADMIN_EMAIL && password === DEMO_ADMIN_PASSWORD) {
        sessionStorage.setItem(DEMO_SESSION_KEY, email.trim());
        setUser({ email: email.trim(), isDemoPreview: true });
        return { error: null };
      }
      return {
        error:
          'Thông tin đăng nhập xem trước không khớp. Hãy dùng tài khoản điền sẵn bên dưới.',
      };
    }

    const { data, error } = await client.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      return { error: error.message };
    }

    if (data.user?.email) {
      setUser({ email: data.user.email, isDemoPreview: false });
    }
    return { error: null };
  }

  async function signOut(): Promise<void> {
    const client = getAdminSupabaseClient();
    if (!client) {
      sessionStorage.removeItem(DEMO_SESSION_KEY);
      setUser(null);
      return;
    }
    await client.auth.signOut();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, supabaseReady, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
