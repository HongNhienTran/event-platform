import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus, Search } from 'lucide-react';
import { getAdminSupabaseClient } from '@/lib/supabase';
import type { Database } from '@/types/database';
import { EmptyState } from '@/components/ui/EmptyState';

type ServiceRow = Database['public']['Tables']['services']['Row'];

export function ServicesAdminPage() {
  const [items, setItems] = useState<ServiceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const client = getAdminSupabaseClient();
    if (!client) {
      setLoading(false);
      return;
    }
    client
      .from('services')
      .select('*')
      .order('sort_order', { ascending: true })
      .then(({ data }) => {
        setItems(data ?? []);
        setLoading(false);
      });
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.slug.toLowerCase().includes(q) ||
        (i.summary ?? '').toLowerCase().includes(q),
    );
  }, [items, query]);

  return (
    <>
      <header className="bg-pure-white border-b border-border-gray px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <h1 className="font-headline text-title-lg text-ink-black">Quản lý Dịch vụ</h1>
        <Link
          to="/dich-vu/tao-moi"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-deep-ocean-blue font-label text-label-md transition-colors duration-state-change"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Thêm dịch vụ</span>
        </Link>
      </header>

      <main className="p-6 lg:p-8 flex-1 w-full flex flex-col gap-6">
        <section className="bg-pure-white border border-border-gray rounded overflow-hidden w-full">
          <div className="px-6 py-4 border-b border-border-gray flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-title-md text-ink-black">
                Danh sách Dịch vụ
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Tổng cộng {items.length} dịch vụ
              </p>
            </div>
            <label className="relative flex items-center w-full sm:w-80">
              <span className="sr-only">Tìm kiếm dịch vụ</span>
              <Search
                className="w-4 h-4 text-muted-gray absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm theo tên hoặc slug..."
                className="w-full pl-9 pr-4 py-2 rounded border border-border-gray bg-cloud-white text-ink-black text-body-sm focus:border-electric-blue focus:ring-2 focus:ring-primary-tint focus:outline-none"
              />
            </label>
          </div>

          {loading ? (
            <div className="p-8 animate-pulse h-40" />
          ) : filtered.length === 0 ? (
            <div className="py-8">
              <EmptyState
                title={items.length === 0 ? 'Hiện chưa có dịch vụ nào' : 'Không tìm thấy dịch vụ phù hợp'}
                description={
                  items.length === 0
                    ? 'Nhấn nút "Thêm dịch vụ" ở góc trên bên phải để tạo dịch vụ đầu tiên.'
                    : 'Thử thay đổi từ khóa tìm kiếm.'
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-cloud-white border-b border-border-gray font-label text-label-sm uppercase text-light-on-surface-variant">
                    <th className="px-6 py-3">Dịch vụ</th>
                    <th className="px-6 py-3">Slug</th>
                    <th className="px-6 py-3">Thứ tự</th>
                    <th className="px-6 py-3">Trạng thái</th>
                    <th className="px-6 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-gray">
                  {filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-cloud-white/60 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-label text-label-lg text-ink-black">{item.title}</p>
                        {item.summary ? (
                          <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-1">
                            {item.summary}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-6 py-4 font-mono text-body-sm text-light-on-surface-variant">
                        /{item.slug}
                      </td>
                      <td className="px-6 py-4 font-body text-body-sm tabular-nums">
                        {item.sort_order}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-sm font-label text-label-sm ${
                            item.is_published
                              ? 'bg-primary-tint text-deep-ocean-blue'
                              : 'bg-cloud-white text-muted-gray'
                          }`}
                        >
                          {item.is_published ? 'Đang hiển thị' : 'Ẩn'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          to={`/dich-vu/${item.id}`}
                          className="inline-flex items-center gap-1 font-label text-label-md text-light-secondary hover:text-deep-ocean-blue"
                        >
                          <span>Chi tiết &amp; Sửa</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </>
  );
}
