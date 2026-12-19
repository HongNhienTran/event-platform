import { useEffect, useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { getAdminSupabaseClient } from '@/lib/supabase';
import { EmptyState } from '@/components/ui/EmptyState';

export function BannerAdminPage() {
  const [bannerId, setBannerId] = useState<string | null>(null);
  const [heading, setHeading] = useState('');
  const [subheading, setSubheading] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [mediaId, setMediaId] = useState('');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const client = getAdminSupabaseClient();
    if (!client) {
      setLoading(false);
      return;
    }
    client
      .from('home_banner')
      .select('*')
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setBannerId(data.id);
          setHeading(data.heading ?? '');
          setSubheading(data.subheading ?? '');
          setLinkUrl(data.link_url ?? '');
          setMediaId(data.media_id ?? '');
        }
        setLoading(false);
      });
  }, []);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    const client = getAdminSupabaseClient();
    if (!client) {
      setNotice('Chế độ xem trước: cần kết nối Supabase để lưu banner.');
      return;
    }

    const payload = {
      heading: heading.trim() || null,
      subheading: subheading.trim() || null,
      link_url: linkUrl.trim() || null,
      media_id: mediaId.trim() || null,
    };

    if (bannerId) {
      const { error } = await client.from('home_banner').update(payload).eq('id', bannerId);
      setNotice(error ? `Lỗi: ${error.message}` : 'Đã cập nhật banner Trang chủ.');
    } else {
      const { data, error } = await client
        .from('home_banner')
        .insert(payload)
        .select('id')
        .single();
      if (data) setBannerId(data.id);
      setNotice(error ? `Lỗi: ${error.message}` : 'Đã lưu banner Trang chủ.');
    }
  }

  return (
    <>
      <header className="bg-pure-white border-b border-border-gray px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <h1 className="font-headline text-title-lg text-ink-black">
          Quản lý Banner Trang chủ
        </h1>
      </header>

      <main className="p-6 lg:p-8 flex-1 w-full flex flex-col gap-6">
        {loading ? (
          <div className="bg-pure-white border border-border-gray rounded p-6 animate-pulse h-48" />
        ) : (
          <section className="bg-pure-white border border-border-gray rounded p-6 flex flex-col gap-4">
            {!bannerId ? (
              <EmptyState
                title="Chưa cấu hình banner Trang chủ"
                description="Trang chủ đang sử dụng nền mặc định trong code. Nhập thông tin bên dưới khi kết nối Supabase."
              />
            ) : null}

            <form onSubmit={handleSave} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-ink-black">Tiêu đề chính</span>
                <input
                  type="text"
                  value={heading}
                  onChange={(e) => setHeading(e.target.value)}
                  placeholder="Tiêu đề hiển thị trên banner Trang chủ"
                  className="px-3 py-2 rounded border border-border-gray text-body-md"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-ink-black">Mô tả ngắn</span>
                <textarea
                  rows={2}
                  value={subheading}
                  onChange={(e) => setSubheading(e.target.value)}
                  placeholder="Mô tả ngắn dưới tiêu đề..."
                  className="px-3 py-2 rounded border border-border-gray text-body-md"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-ink-black">
                    ID ảnh trong Thư viện Media (`media_id`)
                  </span>
                  <input
                    type="text"
                    value={mediaId}
                    onChange={(e) => setMediaId(e.target.value)}
                    placeholder="UUID từ bảng media"
                    className="px-3 py-2 rounded border border-border-gray text-body-md font-mono"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-ink-black">
                    Đường dẫn nút CTA (`link_url`)
                  </span>
                  <input
                    type="text"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="/su-kien hoặc https://..."
                    className="px-3 py-2 rounded border border-border-gray text-body-md"
                  />
                </label>
              </div>

              {notice ? (
                <p className="font-body text-body-sm text-deep-ocean-blue bg-primary-tint px-4 py-2 rounded">
                  {notice}
                </p>
              ) : null}

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-deep-ocean-blue font-label text-label-lg transition-colors duration-state-change"
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>Lưu banner</span>
                </button>
              </div>
            </form>
          </section>
        )}
      </main>
    </>
  );
}
