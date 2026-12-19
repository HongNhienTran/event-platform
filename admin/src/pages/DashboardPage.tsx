import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus } from 'lucide-react';
import { getAdminSupabaseClient } from '@/lib/supabase';
import { EmptyState } from '@/components/ui/EmptyState';

interface DashboardStats {
  upcomingEvents: number;
  draftEventsAndPosts: number;
  publishedServices: number;
  visibleChannels: number;
}

const QUICK_ACTIONS = [
  {
    title: 'Thêm dịch vụ mới',
    description: 'Tạo gói dịch vụ hiển thị trên website và banner trang Dịch vụ.',
    href: '/dich-vu/tao-moi',
  },
  {
    title: 'Tạo sự kiện mới',
    description: 'Lên lịch sự kiện, gắn link đăng ký chính thức và bộ ảnh.',
    href: '/su-kien/tao-moi',
  },
  {
    title: 'Viết bài chuẩn SEO',
    description: 'Soạn bài viết dự án hoặc sự kiện theo cấu trúc khối và thẻ SEO.',
    href: '/bai-viet/tao-moi',
  },
  {
    title: 'Quản lý thông tin liên hệ',
    description: 'Cấu hình email nhận form và các kênh liên hệ công khai.',
    href: '/lien-he',
  },
] as const;

export function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    upcomingEvents: 0,
    draftEventsAndPosts: 0,
    publishedServices: 0,
    visibleChannels: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const client = getAdminSupabaseClient();
    if (!client) {
      setLoading(false);
      return;
    }

    const nowIso = new Date().toISOString();
    Promise.all([
      client
        .from('events')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'published')
        .gt('start_at', nowIso),
      client
        .from('events')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'draft'),
      client
        .from('posts')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'draft'),
      client
        .from('services')
        .select('id', { count: 'exact', head: true })
        .eq('is_published', true),
      client
        .from('contact_channels')
        .select('id', { count: 'exact', head: true })
        .eq('is_visible', true),
    ])
      .then(([upcomingRes, draftEventsRes, draftPostsRes, servicesRes, channelsRes]) => {
        setStats({
          upcomingEvents: upcomingRes.count ?? 0,
          draftEventsAndPosts: (draftEventsRes.count ?? 0) + (draftPostsRes.count ?? 0),
          publishedServices: servicesRes.count ?? 0,
          visibleChannels: channelsRes.count ?? 0,
        });
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  return (
    <>
      <header className="bg-pure-white border-b border-border-gray px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <h1 className="font-headline text-title-lg text-ink-black">Tổng quan Hệ thống</h1>
        <Link
          to="/su-kien/tao-moi"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-light-secondary text-light-on-secondary hover:bg-deep-ocean-blue font-label text-label-md transition-colors duration-state-change"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Tạo sự kiện mới</span>
        </Link>
      </header>

      <main className="p-6 lg:p-8 flex-1 w-full flex flex-col gap-8">
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <div className="bg-pure-white border border-border-gray border-t-2 border-t-deep-ocean-blue rounded p-5 flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Sự kiện Sắp diễn ra
            </span>
            <span className="font-headline text-headline-lg text-ink-black tabular-nums">
              {loading ? '—' : stats.upcomingEvents}
            </span>
            <span className="font-body text-body-sm text-light-secondary">
              Đang xuất bản
            </span>
          </div>

          <div className="bg-pure-white border border-border-gray border-t-2 border-t-fire-amber rounded p-5 flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Bản nháp (Sự kiện &amp; Bài viết)
            </span>
            <span className="font-headline text-headline-lg text-ink-black tabular-nums">
              {loading ? '—' : stats.draftEventsAndPosts}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Chờ hoàn thiện &amp; xuất bản
            </span>
          </div>

          <div className="bg-pure-white border border-border-gray border-t-2 border-t-electric-blue rounded p-5 flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Dịch vụ Công khai
            </span>
            <span className="font-headline text-headline-lg text-ink-black tabular-nums">
              {loading ? '—' : stats.publishedServices}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Đang hiển thị trên website
            </span>
          </div>

          <div className="bg-pure-white border border-border-gray border-t-2 border-t-ink-black rounded p-5 flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Kênh Liên hệ Hiển thị
            </span>
            <span className="font-headline text-headline-lg text-ink-black tabular-nums">
              {loading ? '—' : stats.visibleChannels}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Chân trang &amp; Về chúng tôi
            </span>
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="font-headline text-title-md text-ink-black">
            Thao tác nhanh
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {QUICK_ACTIONS.map((action) => (
              <Link
                key={action.href}
                to={action.href}
                className="group bg-pure-white border border-border-gray hover:border-electric-blue rounded p-5 flex flex-col justify-between gap-4 transition-colors duration-state-change"
              >
                <div className="flex flex-col gap-1">
                  <h3 className="font-headline text-title-md text-ink-black group-hover:text-light-secondary transition-colors">
                    {action.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {action.description}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 font-label text-label-md text-light-secondary">
                  <span>Mở ngay</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="bg-pure-white border border-border-gray rounded overflow-hidden">
          <div className="px-6 py-4 border-b border-border-gray flex items-center justify-between">
            <h2 className="font-headline text-title-md text-ink-black">
              Trạng thái Nội dung
            </h2>
            <Link
              to="/bai-viet"
              className="font-label text-label-md text-light-secondary hover:text-deep-ocean-blue"
            >
              Mở quản lý bài viết
            </Link>
          </div>
          <EmptyState
            title="Chưa có hoạt động cập nhật nào"
            description="Khi bạn kết nối Supabase và tạo dịch vụ, sự kiện hoặc bài viết đầu tiên, các cập nhật gần đây sẽ hiển thị tại đây."
          />
        </section>
      </main>
    </>
  );
}
