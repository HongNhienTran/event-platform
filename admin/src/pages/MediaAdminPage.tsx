import { useEffect, useState, type ChangeEvent } from 'react';
import { Copy, Trash2, Upload } from 'lucide-react';
import { getAdminSupabaseClient } from '@/lib/supabase';
import type { Database } from '@/types/database';
import { EmptyState } from '@/components/ui/EmptyState';

type MediaRow = Database['public']['Tables']['media']['Row'];

export function MediaAdminPage() {
  const [items, setItems] = useState<MediaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  async function loadMedia() {
    const client = getAdminSupabaseClient();
    if (!client) {
      setLoading(false);
      return;
    }
    const { data } = await client
      .from('media')
      .select('*')
      .order('created_at', { ascending: false });
    setItems(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadMedia();
  }, []);

  async function handleUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const client = getAdminSupabaseClient();
    if (!client) {
      setNotice('Chế độ xem trước: cần kết nối Supabase để tải ảnh lên bucket media.');
      return;
    }

    const path = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const { error: uploadErr } = await client.storage.from('media').upload(path, file);
    if (uploadErr) {
      setNotice(`Lỗi tải ảnh: ${uploadErr.message}`);
      return;
    }

    const { error: dbErr } = await client.from('media').insert({
      path,
      alt: file.name,
      size: file.size,
    });
    setNotice(dbErr ? `Lỗi lưu metadata: ${dbErr.message}` : 'Đã tải ảnh lên thành công.');
    await loadMedia();
  }

  async function handleDelete(item: MediaRow) {
    const client = getAdminSupabaseClient();
    if (!client) return;
    await client.storage.from('media').remove([item.path]);
    await client.from('media').delete().eq('id', item.id);
    await loadMedia();
  }

  function getPublicUrl(path: string): string {
    const base = import.meta.env.VITE_SUPABASE_URL?.trim().replace(/\/+$/, '');
    return base ? `${base}/storage/v1/object/public/media/${path}` : path;
  }

  return (
    <>
      <header className="bg-pure-white border-b border-border-gray px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <h1 className="font-headline text-title-lg text-ink-black">
          Thư viện Media (Bucket `media`)
        </h1>
        <label className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-deep-ocean-blue font-label text-label-md cursor-pointer transition-colors duration-state-change">
          <Upload className="w-4 h-4" aria-hidden="true" />
          <span>Tải ảnh lên</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            onChange={handleUpload}
            className="sr-only"
          />
        </label>
      </header>

      <main className="p-6 lg:p-8 flex-1 w-full flex flex-col gap-6">
        {notice ? (
          <p className="font-body text-body-sm text-deep-ocean-blue bg-primary-tint px-4 py-2 rounded">
            {notice}
          </p>
        ) : null}

        {loading ? (
          <div className="bg-pure-white border border-border-gray rounded p-6 animate-pulse h-40" />
        ) : items.length === 0 ? (
          <div className="bg-pure-white border border-border-gray rounded">
            <EmptyState
              title="Thư viện Media đang trống"
              description="Chưa có ảnh nào được tải lên Supabase Storage (bucket media)."
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((item) => {
              const url = getPublicUrl(item.path);
              return (
                <div
                  key={item.id}
                  className="bg-pure-white border border-border-gray rounded overflow-hidden flex flex-col"
                >
                  <img
                    src={url}
                    alt={item.alt || item.path}
                    className="w-full h-40 object-cover bg-cloud-white"
                  />
                  <div className="p-3 flex flex-col gap-2">
                    <p className="font-label text-label-sm text-ink-black truncate">
                      {item.alt || item.path}
                    </p>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => navigator.clipboard?.writeText(url)}
                        className="inline-flex items-center gap-1 font-label text-label-sm text-light-secondary hover:text-deep-ocean-blue"
                      >
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Chép URL</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="inline-flex items-center gap-1 font-label text-label-sm text-flame-red hover:underline"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Xóa</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}
