import Link from 'next/link';
import Image from 'next/image';
import type { ContactChannel } from '@/lib/data/contact';
import { sanitizeHref } from '@/lib/blocks/sanitize';

const NAV_LINKS = [
  { href: '/', label: 'Trang chủ' },
  { href: '/dich-vu', label: 'Dịch vụ' },
  { href: '/su-kien', label: 'Sự kiện' },
  { href: '/bai-viet', label: 'Bài viết' },
  { href: '/ve-chung-toi', label: 'Về chúng tôi' },
] as const;

const SOCIAL_TYPES = new Set([
  'facebook',
  'instagram',
  'youtube',
  'tiktok',
  'zalo',
  'website',
  'other',
]);

export function SiteFooter({ channels }: { channels: ContactChannel[] }) {
  const directChannels = channels.filter((c) => !SOCIAL_TYPES.has(c.type));
  const socialChannels = channels.filter((c) => SOCIAL_TYPES.has(c.type));
  const hasAnyChannels = channels.length > 0;

  return (
    <footer className="bg-deep-ocean-blue text-on-deep-ocean-blue border-t border-dark-outline">
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-12 gap-12">
        <div className="md:col-span-5 flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <Image
              src="/logo.jpg"
              alt="Logo Brotherhood Event"
              width={36}
              height={36}
              className="w-9 h-9 rounded-sm object-cover border border-dark-outline"
            />
            <span className="font-headline text-title-md text-on-deep-ocean-blue">
              BROTHERHOOD EVENT
            </span>
          </div>
          <p className="font-body text-body-sm text-dark-on-surface-variant max-w-sm">
            Đơn vị tổ chức và sản xuất sự kiện chuyên nghiệp, kiến tạo các hội nghị, kích hoạt thương hiệu và trải nghiệm trực tiếp đẳng cấp.
          </p>
        </div>

        <div className="md:col-span-3 flex flex-col gap-2">
          <h3 className="font-label text-label-md uppercase text-dark-on-surface-variant">
            Điều hướng
          </h3>
          <nav aria-label="Điều hướng chân trang" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="font-body text-body-sm text-on-deep-ocean-blue hover:text-dark-secondary transition-colors duration-state-change"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {hasAnyChannels ? (
          <div className="md:col-span-4 flex flex-col gap-2">
            <h3 className="font-label text-label-md uppercase text-dark-on-surface-variant">
              Liên hệ
            </h3>
            {directChannels.map((channel) => {
              const safeUrl = sanitizeHref(channel.url);
              return safeUrl ? (
                <a
                  key={channel.id}
                  href={safeUrl}
                  className="font-body text-body-sm text-on-deep-ocean-blue hover:text-dark-secondary transition-colors duration-state-change tabular-nums"
                >
                  {channel.value}
                </a>
              ) : (
                <p
                  key={channel.id}
                  className="font-body text-body-sm text-dark-on-surface-variant tabular-nums"
                >
                  {channel.value}
                </p>
              );
            })}

            {socialChannels.length > 0 ? (
              <div className="flex flex-wrap items-center gap-4 pt-2">
                {socialChannels.map((channel) => {
                  const safeUrl = sanitizeHref(channel.url);
                  if (!safeUrl) {
                    return (
                      <span
                        key={channel.id}
                        className="font-label text-label-md text-dark-on-surface-variant"
                      >
                        {channel.label}
                      </span>
                    );
                  }
                  const isExternal = safeUrl.startsWith('http');
                  return (
                    <a
                      key={channel.id}
                      href={safeUrl}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noopener noreferrer' : undefined}
                      className="font-label text-label-md text-dark-on-surface-variant hover:text-on-deep-ocean-blue transition-colors duration-state-change"
                    >
                      {channel.label}
                    </a>
                  );
                })}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="border-t border-dark-outline">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            © {new Date().getFullYear()} Brotherhood Event. Bảo lưu mọi quyền.
          </p>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Tổ chức &amp; Sản xuất Sự kiện
          </p>
        </div>
      </div>
    </footer>
  );
}
