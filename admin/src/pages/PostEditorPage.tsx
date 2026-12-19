import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Save, Trash2 } from 'lucide-react';
import { getAdminSupabaseClient } from '@/lib/supabase';
import type { ContentStatus, Database, PostType } from '@/types/database';
import { toSlug } from '@/lib/slug';
import { BlockEditor, type SimpleBlock } from '@/components/ui/BlockEditor';

const SEO_STARTER_BLOCKS: SimpleBlock[] = [
  { id: 'intro', type: 'paragraph', content: '' },
  { id: 'h2-1', type: 'heading', props: { level: 2 }, content: 'Tổng quan chương trình' },
  { id: 'body-1', type: 'paragraph', content: '' },
  { id: 'h2-2', type: 'heading', props: { level: 2 }, content: 'Điểm nhấn triển khai' },
  { id: 'body-2', type: 'paragraph', content: '' },
];

export function PostEditorPage() {
  const { id } = useParams<{ id: string }>();
  const isCreate = !id;
  const navigate = useNavigate();

  const [loading, setLoading] = useState(!isCreate);
  const [notFound, setNotFound] = useState(false);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [coverAlt, setCoverAlt] = useState('');
  const [type, setType] = useState<PostType>('project');
  const [tagsInput, setTagsInput] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [status, setStatus] = useState<ContentStatus>('draft');
  const [blocks, setBlocks] = useState<SimpleBlock[]>(SEO_STARTER_BLOCKS);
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
      .from('posts')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) {
          setNotFound(true);
        } else {
          setTitle(data.title);
          setSlug(data.slug);
          setExcerpt(data.excerpt ?? '');
          setSeoTitle(data.seo_title ?? '');
          setSeoDescription(data.seo_description ?? '');
          setCoverUrl(data.cover_url ?? '');
          setCoverAlt(data.cover_alt ?? '');
          setType(data.type);
          setTagsInput(data.tags.join(', '));
          setAuthorName(data.author_name ?? '');
          setStatus(data.status);
          setBlocks(Array.isArray(data.content) ? (data.content as unknown as SimpleBlock[]) : []);
        }
        setLoading(false);
      });
  }, [id, isCreate]);

  async function handleSave(e: FormEvent, nextStatus?: ContentStatus) {
    e.preventDefault();
    const client = getAdminSupabaseClient();
    if (!client) {
      setNotice('Chế độ xem trước: cần kết nối Supabase để lưu bài viết.');
      return;
    }

    const finalStatus = nextStatus ?? status;
    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      title: title.trim(),
      slug: (slug.trim() || toSlug(title)).trim(),
      excerpt: excerpt.trim() || null,
      seo_title: seoTitle.trim() || null,
      seo_description: seoDescription.trim() || null,
      cover_url: coverUrl.trim() || null,
      cover_alt: coverAlt.trim() || null,
      type,
      tags,
      author_name: authorName.trim() || null,
      status: finalStatus,
      content: blocks as unknown as Database['public']['Tables']['posts']['Insert']['content'],
    };

    if (isCreate) {
      const { data, error } = await client
        .from('posts')
        .insert(payload)
        .select('id')
        .single();
      if (error) {
        setNotice(`Lỗi: ${error.message}`);
        return;
      }
      navigate(`/bai-viet/${data.id}`, { replace: true });
    } else if (id) {
      const { error } = await client.from('posts').update(payload).eq('id', id);
      setStatus(finalStatus);
      setNotice(error ? `Lỗi: ${error.message}` : 'Đã cập nhật bài viết thành công.');
    }
  }

  async function handleDelete() {
    if (isCreate || !id) return;
    const client = getAdminSupabaseClient();
    if (!client) return;
    await client.from('posts').delete().eq('id', id);
    navigate('/bai-viet');
  }

  const seoWarnings: string[] = [];
  if (coverUrl && !coverAlt.trim()) seoWarnings.push('Thiếu mô tả ảnh đại diện (cover_alt).');
  if (!seoDescription.trim()) seoWarnings.push('Thiếu mô tả SEO (seo_description).');
  if (blocks.length < 2) seoWarnings.push('Nội dung bài viết còn quá ngắn.');

  return (
    <>
      <header className="bg-pure-white border-b border-border-gray px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            to="/bai-viet"
            className="inline-flex items-center gap-1.5 font-label text-label-md text-light-secondary hover:text-deep-ocean-blue"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Quay lại danh sách</span>
          </Link>
          <span className="text-border-gray">/</span>
          <h1 className="font-headline text-title-lg text-ink-black">
            {isCreate ? 'Viết bài mới (Chuẩn SEO)' : 'Chi tiết & Chỉnh sửa Bài viết'}
          </h1>
        </div>
        <span className="px-2.5 py-0.5 rounded-sm bg-primary-tint text-deep-ocean-blue font-label text-label-sm">
          {status === 'published'
            ? 'Đã xuất bản'
            : status === 'archived'
              ? 'Lưu trữ'
              : 'Nháp'}
        </span>
      </header>

      <main className="p-6 lg:p-8 flex-1 w-full">
        {loading ? (
          <div className="bg-pure-white border border-border-gray rounded p-8 animate-pulse h-64" />
        ) : notFound ? (
          <div className="bg-pure-white border border-border-gray rounded p-8 flex flex-col items-start gap-4">
            <p className="font-headline text-title-md text-ink-black">
              Không tìm thấy bài viết này
            </p>
            <Link
              to="/bai-viet"
              className="px-4 py-2 rounded bg-light-secondary text-light-on-secondary font-label text-label-md"
            >
              Về danh sách bài viết
            </Link>
          </div>
        ) : (
          <form onSubmit={(e) => handleSave(e)} className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
            <div className="xl:col-span-8 bg-pure-white border border-border-gray rounded p-6 flex flex-col gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-ink-black">
                    Tiêu đề bài viết (H1) *
                  </span>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (isCreate) setSlug(toSlug(e.target.value));
                    }}
                    placeholder="Nhập tiêu đề bài viết"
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
                    placeholder="duong-dan-bai-viet"
                    className="px-3 py-2 rounded border border-border-gray text-body-md font-mono"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-ink-black">Tóm tắt (Excerpt)</span>
                <textarea
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  className="px-3 py-2 rounded border border-border-gray text-body-md"
                />
              </label>

              <div className="flex flex-col gap-1">
                <span className="font-label text-label-md text-ink-black">
                  Nội dung bài viết (Khối)
                </span>
                <BlockEditor blocks={blocks} onChange={setBlocks} />
              </div>
            </div>

            <aside className="xl:col-span-4 flex flex-col gap-6">
              <div className="bg-pure-white border border-border-gray rounded p-6 flex flex-col gap-4">
                <h2 className="font-headline text-title-md text-ink-black border-b border-border-gray pb-2">
                  Phân loại &amp; Ảnh đại diện
                </h2>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-ink-black">Loại bài viết</span>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as PostType)}
                    className="px-3 py-2 rounded border border-border-gray text-body-md"
                  >
                    <option value="project">Dự án (project)</option>
                    <option value="event">Sự kiện (event)</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-ink-black">Tác giả</span>
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Tên tác giả"
                    className="px-3 py-2 rounded border border-border-gray text-body-md"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-ink-black">
                    Thẻ (cách nhau dấu phẩy)
                  </span>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="hoi-nghi, san-xuat"
                    className="px-3 py-2 rounded border border-border-gray text-body-md"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-ink-black">
                    Ảnh đại diện (URL)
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
                  <span className="font-label text-label-md text-ink-black">
                    Mô tả ảnh đại diện (`cover_alt`)
                  </span>
                  <input
                    type="text"
                    value={coverAlt}
                    onChange={(e) => setCoverAlt(e.target.value)}
                    placeholder="Mô tả nội dung ảnh..."
                    className="px-3 py-2 rounded border border-border-gray text-body-md"
                  />
                </label>
              </div>

              <div className="bg-pure-white border border-border-gray rounded p-6 flex flex-col gap-4">
                <h2 className="font-headline text-title-md text-ink-black border-b border-border-gray pb-2">
                  Tối ưu SEO
                </h2>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between">
                    <span className="font-label text-label-sm text-ink-black">
                      Tiêu đề SEO (`seo_title`)
                    </span>
                    <span className="font-label text-label-sm text-muted-gray tabular-nums">
                      {seoTitle.length} / 60
                    </span>
                  </div>
                  <input
                    type="text"
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    placeholder="Mặc định dùng Tiêu đề bài viết"
                    className="px-3 py-2 rounded border border-border-gray text-body-sm"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between">
                    <span className="font-label text-label-sm text-ink-black">
                      Mô tả SEO (`seo_description`)
                    </span>
                    <span className="font-label text-label-sm text-muted-gray tabular-nums">
                      {seoDescription.length} / 155
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    placeholder="Mô tả ngắn gọn trên Google..."
                    className="px-3 py-2 rounded border border-border-gray text-body-sm"
                  />
                </label>

                {seoWarnings.length > 0 ? (
                  <div className="flex flex-col gap-1 text-amber-900 bg-amber-tint px-3 py-2 rounded text-body-sm">
                    {seoWarnings.map((w) => (
                      <div key={w} className="flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{w}</span>
                      </div>
                    ))}
                  </div>
                ) : null}

                <div className="p-3 rounded bg-cloud-white border border-border-gray">
                  <p className="font-label text-label-sm text-muted-gray mb-1">
                    Xem trước Google
                  </p>
                  <p className="font-headline text-title-md text-light-secondary line-clamp-1">
                    {seoTitle.trim() || title.trim() || 'Tiêu đề bài viết'}
                  </p>
                  <p className="font-body text-body-sm text-emerald-700 truncate">
                    /bai-viet/{slug || 'slug-bai-viet'}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                    {seoDescription.trim() ||
                      excerpt.trim() ||
                      'Mô tả SEO của bài viết sẽ hiển thị ở đây.'}
                  </p>
                </div>

                {notice ? (
                  <p className="font-body text-body-sm text-deep-ocean-blue bg-primary-tint px-4 py-2 rounded">
                    {notice}
                  </p>
                ) : null}

                <div className="flex flex-col gap-2 pt-2 border-t border-border-gray">
                  <button
                    type="button"
                    onClick={(e) => handleSave(e, 'published')}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded bg-light-secondary text-light-on-secondary hover:bg-deep-ocean-blue font-label text-label-lg transition-colors duration-state-change"
                  >
                    <Save className="w-4 h-4" aria-hidden="true" />
                    <span>Xuất bản bài viết</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleSave(e, 'draft')}
                    className="w-full px-4 py-2 rounded border border-border-gray text-ink-black hover:bg-cloud-white font-label text-label-md"
                  >
                    Lưu nháp
                  </button>
                  {!isCreate ? (
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded border border-flame-red/40 text-flame-red hover:bg-red-tint font-label text-label-md"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      <span>Xóa bài viết</span>
                    </button>
                  ) : null}
                </div>
              </div>
            </aside>
          </form>
        )}
      </main>
    </>
  );
}
