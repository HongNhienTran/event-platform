import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  Save,
  Settings,
  Share2,
  Trash2,
} from 'lucide-react';
import { getAdminSupabaseClient } from '@/lib/supabase';
import type { ContactChannelType, Database } from '@/types/database';
import { EmptyState } from '@/components/ui/EmptyState';

type ContactChannelRow = Database['public']['Tables']['contact_channels']['Row'];

const CHANNEL_OPTIONS: { value: ContactChannelType; label: string }[] = [
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Số điện thoại / Hotline' },
  { value: 'address', label: 'Địa chỉ văn phòng' },
  { value: 'zalo', label: 'Zalo' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'website', label: 'Website' },
  { value: 'other', label: 'Khác' },
];

function ChannelIcon({ type }: { type: ContactChannelType }) {
  switch (type) {
    case 'email':
      return <Mail className="w-5 h-5" aria-hidden="true" />;
    case 'phone':
      return <Phone className="w-5 h-5" aria-hidden="true" />;
    case 'address':
      return <MapPin className="w-5 h-5" aria-hidden="true" />;
    case 'zalo':
      return <MessageCircle className="w-5 h-5" aria-hidden="true" />;
    case 'facebook':
    case 'instagram':
    case 'youtube':
    case 'tiktok':
      return <Share2 className="w-5 h-5" aria-hidden="true" />;
    default:
      return <Globe className="w-5 h-5" aria-hidden="true" />;
  }
}

export function ContactsAdminPage() {
  const [activeTab, setActiveTab] = useState<'channels' | 'settings'>('channels');
  const [editingChannel, setEditingChannel] = useState(false);

  const [channels, setChannels] = useState<ContactChannelRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [recipientEmail, setRecipientEmail] = useState('');
  const [ccInput, setCcInput] = useState('');
  const [formEnabled, setFormEnabled] = useState(true);
  const [settingsNotice, setSettingsNotice] = useState<string | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [type, setType] = useState<ContactChannelType>('email');
  const [label, setLabel] = useState('');
  const [value, setValue] = useState('');
  const [url, setUrl] = useState('');
  const [sortOrder, setSortOrder] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [channelNotice, setChannelNotice] = useState<string | null>(null);

  async function loadData() {
    const client = getAdminSupabaseClient();
    if (!client) {
      setLoading(false);
      return;
    }

    const [channelsRes, settingsRes] = await Promise.all([
      client
        .from('contact_channels')
        .select('*')
        .order('sort_order', { ascending: true }),
      client
        .from('site_settings')
        .select('value')
        .eq('key', 'contact_form')
        .maybeSingle(),
    ]);

    setChannels(channelsRes.data ?? []);
    if (settingsRes.data?.value && typeof settingsRes.data.value === 'object') {
      const val = settingsRes.data.value as Record<string, unknown>;
      setRecipientEmail(typeof val.recipient_email === 'string' ? val.recipient_email : '');
      setCcInput(Array.isArray(val.cc) ? val.cc.join(', ') : '');
      setFormEnabled(typeof val.enabled === 'boolean' ? val.enabled : true);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  function openCreateChannel() {
    setSelectedId(null);
    setType('email');
    setLabel('');
    setValue('');
    setUrl('');
    setSortOrder(channels.length);
    setIsVisible(true);
    setChannelNotice(null);
    setActiveTab('channels');
    setEditingChannel(true);
  }

  function openEditChannel(ch: ContactChannelRow) {
    setSelectedId(ch.id);
    setType(ch.type);
    setLabel(ch.label);
    setValue(ch.value);
    setUrl(ch.url ?? '');
    setSortOrder(ch.sort_order);
    setIsVisible(ch.is_visible);
    setChannelNotice(null);
    setActiveTab('channels');
    setEditingChannel(true);
  }

  async function handleSaveChannel(e: FormEvent) {
    e.preventDefault();
    const client = getAdminSupabaseClient();
    if (!client) {
      setChannelNotice('Chế độ xem trước: cần kết nối Supabase để lưu kênh liên hệ.');
      return;
    }

    const payload = {
      type,
      label: label.trim(),
      value: value.trim(),
      url: url.trim() || null,
      sort_order: Number(sortOrder) || 0,
      is_visible: isVisible,
    };

    if (selectedId) {
      const { error } = await client
        .from('contact_channels')
        .update(payload)
        .eq('id', selectedId);
      if (error) {
        setChannelNotice(`Lỗi: ${error.message}`);
        return;
      }
      setChannelNotice('Đã cập nhật kênh liên hệ.');
    } else {
      const { error } = await client.from('contact_channels').insert(payload);
      if (error) {
        setChannelNotice(`Lỗi: ${error.message}`);
        return;
      }
      setEditingChannel(false);
    }
    await loadData();
  }

  async function handleDeleteChannel(id: string) {
    const client = getAdminSupabaseClient();
    if (!client) return;
    await client.from('contact_channels').delete().eq('id', id);
    setEditingChannel(false);
    await loadData();
  }

  async function handleToggleVisibility(ch: ContactChannelRow) {
    const client = getAdminSupabaseClient();
    if (!client) return;
    await client
      .from('contact_channels')
      .update({ is_visible: !ch.is_visible })
      .eq('id', ch.id);
    await loadData();
  }

  async function handleSaveSettings(e: FormEvent) {
    e.preventDefault();
    const client = getAdminSupabaseClient();
    if (!client) {
      setSettingsNotice('Chế độ xem trước: cần kết nối Supabase để lưu cấu hình form.');
      return;
    }

    const cc = ccInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const { error } = await client.from('site_settings').upsert({
      key: 'contact_form',
      value: {
        recipient_email: recipientEmail.trim() || null,
        cc,
        enabled: formEnabled,
      },
    });
    setSettingsNotice(error ? `Lỗi: ${error.message}` : 'Đã lưu cấu hình nhận email.');
  }

  const visibleCount = channels.filter((c) => c.is_visible).length;

  return (
    <>
      <header className="bg-pure-white border-b border-border-gray px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {editingChannel ? (
            <button
              type="button"
              onClick={() => setEditingChannel(false)}
              className="inline-flex items-center gap-1.5 font-label text-label-md text-light-secondary hover:text-deep-ocean-blue"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Quay lại danh sách</span>
            </button>
          ) : null}
          <h1 className="font-headline text-title-lg text-ink-black">
            {editingChannel
              ? selectedId
                ? 'Chỉnh sửa Kênh Liên hệ'
                : 'Thêm Kênh Liên hệ mới'
              : 'Quản lý Thông tin Liên hệ'}
          </h1>
        </div>

        {!editingChannel ? (
          <button
            type="button"
            onClick={openCreateChannel}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-deep-ocean-blue font-label text-label-md transition-colors duration-state-change"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Thêm kênh liên hệ</span>
          </button>
        ) : null}
      </header>

      <main className="p-6 lg:p-8 flex-1 w-full flex flex-col gap-6">
        {!editingChannel ? (
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-gray pb-4">
            <div className="inline-flex p-1 rounded bg-pure-white border border-border-gray">
              <button
                type="button"
                onClick={() => setActiveTab('channels')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded font-label text-label-md transition-colors ${
                  activeTab === 'channels'
                    ? 'bg-deep-ocean-blue text-on-deep-ocean-blue'
                    : 'text-light-on-surface-variant hover:text-ink-black'
                }`}
              >
                <Share2 className="w-4 h-4" aria-hidden="true" />
                <span>Kênh liên hệ công khai ({channels.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded font-label text-label-md transition-colors ${
                  activeTab === 'settings'
                    ? 'bg-deep-ocean-blue text-on-deep-ocean-blue'
                    : 'text-light-on-surface-variant hover:text-ink-black'
                }`}
              >
                <Settings className="w-4 h-4" aria-hidden="true" />
                <span>Cấu hình Email nhận Form</span>
              </button>
            </div>

            {activeTab === 'channels' ? (
              <div className="flex items-center gap-3 font-body text-body-sm text-light-on-surface-variant">
                <span>
                  Đang hiển thị: <strong className="text-ink-black tabular-nums">{visibleCount}</strong> / {channels.length}
                </span>
              </div>
            ) : null}
          </div>
        ) : null}

        {editingChannel ? (
          <section className="bg-pure-white border border-border-gray rounded p-6 lg:p-8 max-w-3xl">
            <form onSubmit={handleSaveChannel} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-ink-black">Loại kênh</span>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as ContactChannelType)}
                  className="px-3 py-2 rounded border border-border-gray text-body-md"
                >
                  {CHANNEL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-ink-black">Nhãn hiển thị *</span>
                <input
                  type="text"
                  required
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Ví dụ: Hotline tư vấn, Facebook Fanpage"
                  className="px-3 py-2 rounded border border-border-gray text-body-md"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-ink-black">Giá trị hiển thị *</span>
                <input
                  type="text"
                  required
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="Email, số điện thoại, địa chỉ..."
                  className="px-3 py-2 rounded border border-border-gray text-body-md"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-ink-black">
                  Đường dẫn khi bấm (`url`)
                </span>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="mailto:..., tel:..., https://..."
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

              <div className="flex items-center pt-6">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isVisible}
                    onChange={(e) => setIsVisible(e.target.checked)}
                    className="rounded border-border-gray text-electric-blue"
                  />
                  <span className="font-label text-label-md text-ink-black">
                    Hiển thị công khai trên website
                  </span>
                </label>
              </div>

              {channelNotice ? (
                <p className="sm:col-span-2 font-body text-body-sm text-deep-ocean-blue bg-primary-tint px-4 py-2 rounded">
                  {channelNotice}
                </p>
              ) : null}

              <div className="sm:col-span-2 flex items-center justify-between gap-4 pt-4 border-t border-border-gray">
                {selectedId ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteChannel(selectedId)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-flame-red/40 text-flame-red hover:bg-red-tint font-label text-label-md"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    <span>Xóa kênh</span>
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded bg-light-secondary text-light-on-secondary hover:bg-deep-ocean-blue font-label text-label-lg transition-colors duration-state-change"
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>{selectedId ? 'Cập nhật kênh' : 'Lưu kênh liên hệ'}</span>
                </button>
              </div>
            </form>
          </section>
        ) : activeTab === 'channels' ? (
          loading ? (
            <div className="bg-pure-white border border-border-gray rounded p-8 animate-pulse h-48" />
          ) : channels.length === 0 ? (
            <div className="bg-pure-white border border-border-gray rounded py-8">
              <EmptyState
                title="Chưa có kênh liên hệ nào"
                description="Thêm email, số điện thoại, địa chỉ văn phòng hoặc mạng xã hội để hiển thị ở chân trang và trang Về chúng tôi."
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {channels.map((ch) => {
                const typeLabel =
                  CHANNEL_OPTIONS.find((o) => o.value === ch.type)?.label ?? ch.type;
                return (
                  <article
                    key={ch.id}
                    className="bg-pure-white border border-border-gray rounded p-6 flex flex-col justify-between gap-4 hover:border-electric-blue transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded bg-primary-tint text-deep-ocean-blue flex items-center justify-center shrink-0">
                          <ChannelIcon type={ch.type} />
                        </div>
                        <div className="min-w-0">
                          <span className="font-label text-label-sm uppercase text-muted-gray">
                            {typeLabel} · #{ch.sort_order}
                          </span>
                          <h3 className="font-headline text-title-md text-ink-black truncate">
                            {ch.label}
                          </h3>
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-sm font-label text-label-sm shrink-0 ${
                          ch.is_visible
                            ? 'bg-primary-tint text-deep-ocean-blue'
                            : 'bg-cloud-white text-muted-gray'
                        }`}
                      >
                        {ch.is_visible ? 'Hiển thị' : 'Đang ẩn'}
                      </span>
                    </div>

                    <div className="flex flex-col gap-1 bg-cloud-white rounded p-3 border border-border-gray/60">
                      <p className="font-body text-body-md text-ink-black break-words">
                        {ch.value}
                      </p>
                      {ch.url ? (
                        <p className="font-mono text-label-sm text-light-secondary truncate">
                          {ch.url}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-border-gray">
                      <button
                        type="button"
                        onClick={() => handleToggleVisibility(ch)}
                        className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface-variant hover:text-ink-black"
                      >
                        {ch.is_visible ? (
                          <>
                            <EyeOff className="w-4 h-4" aria-hidden="true" />
                            <span>Ẩn khỏi web</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-4 h-4" aria-hidden="true" />
                            <span>Hiện lên web</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditChannel(ch)}
                        className="inline-flex items-center gap-1.5 font-label text-label-md text-light-secondary hover:text-deep-ocean-blue"
                      >
                        <Pencil className="w-4 h-4" aria-hidden="true" />
                        <span>Chỉnh sửa</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )
        ) : (
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
            <div className="xl:col-span-7 bg-pure-white border border-border-gray rounded p-6 lg:p-8 flex flex-col gap-5">
              <div className="flex items-center justify-between border-b border-border-gray pb-3">
                <div>
                  <h2 className="font-headline text-title-md text-ink-black">
                    Địa chỉ Email nhận Form Báo giá &amp; Liên hệ
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Lưu trong bảng `site_settings` (khóa `contact_form`)
                  </p>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-sm font-label text-label-sm ${
                    formEnabled
                      ? 'bg-primary-tint text-deep-ocean-blue'
                      : 'bg-red-tint text-flame-red'
                  }`}
                >
                  {formEnabled ? 'Đang bật nhận form' : 'Đang tạm tắt'}
                </span>
              </div>

              <form onSubmit={handleSaveSettings} className="flex flex-col gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-ink-black">
                    Email nhận thông báo chính
                  </span>
                  <input
                    type="email"
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    placeholder="Để trống để dùng Gmail mặc định của công ty"
                    className="px-3 py-2 rounded border border-border-gray text-body-md"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-ink-black">
                    Danh sách Email CC (cách nhau dấu phẩy)
                  </span>
                  <input
                    type="text"
                    value={ccInput}
                    onChange={(e) => setCcInput(e.target.value)}
                    placeholder="cc1@company.vn, cc2@company.vn"
                    className="px-3 py-2 rounded border border-border-gray text-body-md"
                  />
                </label>

                <label className="inline-flex items-center gap-3 cursor-pointer py-2">
                  <input
                    type="checkbox"
                    checked={formEnabled}
                    onChange={(e) => setFormEnabled(e.target.checked)}
                    className="rounded border-border-gray text-electric-blue"
                  />
                  <span className="font-label text-label-md text-ink-black">
                    Cho phép gửi form Báo giá &amp; Liên hệ từ website công khai
                  </span>
                </label>

                {settingsNotice ? (
                  <p className="font-body text-body-sm text-deep-ocean-blue bg-primary-tint px-4 py-2 rounded">
                    {settingsNotice}
                  </p>
                ) : null}

                <div className="pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded bg-light-secondary text-light-on-secondary hover:bg-deep-ocean-blue font-label text-label-lg transition-colors duration-state-change"
                  >
                    <Save className="w-4 h-4" aria-hidden="true" />
                    <span>Lưu cấu hình email</span>
                  </button>
                </div>
              </form>
            </div>

            <aside className="xl:col-span-5 bg-pure-white border border-border-gray rounded p-6 flex flex-col gap-3">
              <h3 className="font-headline text-title-md text-ink-black">
                Luồng xử lý thư liên hệ
              </h3>
              <ol className="list-decimal pl-5 flex flex-col gap-2 font-body text-body-sm text-light-on-surface-variant">
                <li>Khách điền form Báo giá (Chi tiết dịch vụ) hoặc form Liên hệ (Về chúng tôi).</li>
                <li>Server xác thực Cloudflare Turnstile và kiểm tra giới hạn tần suất theo IP.</li>
                <li>Hệ thống đọc cấu hình `contact_form` và gửi thẳng vào hộp thư Gmail công ty (đặt `Reply-To` là email khách).</li>
                <li>Nội dung form không lưu trong database; quản trị viên trả lời trực tiếp từ Gmail.</li>
              </ol>
            </aside>
          </section>
        )}
      </main>
    </>
  );
}
