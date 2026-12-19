import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Trash2 } from 'lucide-react';
import { getAdminSupabaseClient } from '@/lib/supabase';
import type { Database } from '@/types/database';
import { toSlug } from '@/lib/slug';
import { BlockEditor, type SimpleBlock } from '@/components/ui/BlockEditor';

export function ServiceEditorPage() {
  const { id } = useParams<{ id: string }>();
  const isCreate = !id;
  const navigate = useNavigate();

  const [loading, setLoading] = useState(!isCreate);
  const [notFound, setNotFound] = useState(false);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [summary, setSummary] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [coverAlt, setCoverAlt] = useState('');
  const [sortOrder, setSortOrder] = useState(0);
  const [isPublished, setIsPublished] = useState(false);
  const [blocks, setBlocks] = useState<SimpleBlock[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (isCreate || !id) return;
    const client = getAdminSupabaseClient();
    if (!client) {
      setLoading(false);
      setNotFound(true);
      return;
    }

    client
      .from('services')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) {
          setNotFound(true);
        } else {
          setTitle(data.title);
          setSlug(data.slug);
          setSummary(data.summary ?? '');
          setCoverUrl(data.cover_url ?? '');
          setCoverAlt(data.cover_alt ?? '');
          setSortOrder(data.sort_order);
          setIsPublished(data.is_published);
          setBlocks(Array.isArray(data.content) ? (data.content as unknown as SimpleBlock[]) : []);
        }
        setLoading(false);
      });
  }, [id, isCreate]);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    const client = getAdminSupabaseClient();
    if (!client) {
      setNotice('Chế độ xem trước: cần kết nối Supabase để lưu dịch vụ.');
      return;
    }

    const payload = {
      title: title.trim(),
      slug: (slug.trim() || toSlug(title)).trim(),
      summary: summary.trim() || null,
      cover_url: coverUrl.trim() || null,
      cover_alt: coverAlt.trim() || null,
      sort_order: Number(sortOrder) || 0,
      is_published: isPublished,
      content: blocks as unknown as Database['public']['Tables']['services']['Insert']['content'],
    };

    if (isCreate) {
      const { data, error } = await client
        .from('services')
        .insert(payload)
        .select('id')
        .single();
      if (error) {
        setNotice(`Lỗi: ${error.message}`);
        return;
      }
      navigate(`/dich-vu/${data.id}`, { replace: true });
    } else if (id) {
      const { error } = await client.from('services').update(payload).eq('id', id);
      setNotice(error ? `Lỗi: ${error.message}` : 'Đã cập nhật dịch vụ thành công.');
    }
  }

  async function handleDelete() {
    if (isCreate || !id) return;
    const client = getAdminSupabaseClient();
    if (!client) return;
    await client.from('services').delete().eq('id', id);
    navigate('/dich-vu');
  }

  return (
    <>
      <header className="bg-pure-white border-b border-border-gray px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            to="/dich-vu"
            className="inline-flex items-center gap-1.5 font-label text-label-md text-light-secondary hover:text-deep-ocean-blue"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Quay lại danh sách</span>
          </Link>
          <span className="text-border-gray">/</span>
          <h1 className="font-headline text-title-lg text-ink-black">
            {isCreate ? 'Thêm Dịch vụ mới' : 'Chi tiết & Chỉnh sửa Dịch vụ'}
          </h1>
        </div>
      </header>

      <main className="p-6 lg:p-8 flex-1 w-full">
        {loading ? (
          <div className="bg-pure-white border border-border-gray rounded p-8 animate-pulse h-64" />
        ) : notFound ? (
          <div className="bg-pure-white border border-border-gray rounded p-8 flex flex-col items-start gap-4">
            <p className="font-headline text-title-md text-ink-black">
              Không tìm thấy dịch vụ này
            </p>
            <Link
              to="/dich-vu"
              className="px-4 py-2 rounded bg-light-secondary text-light-on-secondary font-label text-label-md"
            >
              Về danh sách dịch vụ
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSave} className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
            <div className="xl:col-span-8 bg-pure-white border border-border-gray rounded p-6 flex flex-col gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-ink-black">Tên dịch vụ *</span>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (isCreate) setSlug(toSlug(e.target.value));
                    }}
                    placeholder="Ví dụ: Tổ chức Hội nghị"
                    className="px-3 py-2 rounded border border-border-gray text-body-md"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-ink-black">Slug *</span>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="to-chuc-hoi-nghi"
                    className="px-3 py-2 rounded border border-border-gray text-body-md font-mono"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-ink-black">Tóm tắt ngắn</span>
                <textarea
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Mô tả ngắn hiển thị trên thẻ dịch vụ..."
                  className="px-3 py-2 rounded border border-border-gray text-body-md"
                />
              </label>

              <div className="flex flex-col gap-1">
                <span className="font-label text-label-md text-ink-black">
                  Nội dung chi tiết (Khối)
                </span>
                <BlockEditor blocks={blocks} onChange={setBlocks} />
              </div>
            </div>

            <aside className="xl:col-span-4 bg-pure-white border border-border-gray rounded p-6 flex flex-col gap-5">
              <h2 className="font-headline text-title-md text-ink-black border-b border-border-gray pb-2">
                Cấu hình &amp; Ảnh đại diện
              </h2>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-ink-black">
                  Ảnh đại diện (URL từ Media)
                </span>
                <input
                  type="url"
                  value={coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                  placeholder="https://..."
                  className="px-3 py-2 rounded border border-border-gray text-body-md"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-ink-black">Alt ảnh đại diện</span>
                <input
                  type="text"
                  value={coverAlt}
                  onChange={(e) => setCoverAlt(e.target.value)}
                  placeholder="Mô tả ảnh..."
                  className="px-3 py-2 rounded border border-border-gray text-body-md"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-ink-black">Thứ tự hiển thị</span>
                <input
                  type="number"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value))}
                  className="px-3 py-2 rounded border border-border-gray text-body-md tabular-nums"
                />
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="rounded border-border-gray text-electric-blue"
                />
                <span className="font-label text-label-md text-ink-black">
                  Hiển thị công khai (`is_published`)
                </span>
              </label>

              {notice ? (
                <p className="font-body text-body-sm text-deep-ocean-blue bg-primary-tint px-4 py-2 rounded">
                  {notice}
                </p>
              ) : null}

              <div className="flex flex-col gap-2 pt-2 border-t border-border-gray">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded bg-light-secondary text-light-on-secondary hover:bg-deep-ocean-blue font-label text-label-lg transition-colors duration-state-change"
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>{isCreate ? 'Lưu dịch vụ mới' : 'Cập nhật dịch vụ'}</span>
                </button>
                {!isCreate ? (
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded border border-flame-red/40 text-flame-red hover:bg-red-tint font-label text-label-md"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    <span>Xóa dịch vụ</span>
                  </button>
                ) : null}
              </div>
            </aside>
          </form>
        )}
      </main>
    </>
  );
}
