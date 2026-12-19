import type { Metadata } from 'next';
import {
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { getVisibleContactChannels, type ContactChannel } from '@/lib/data/contact';
import { sanitizeHref } from '@/lib/blocks/sanitize';
import { NeutralFallbackImage } from '@/components/ui/NeutralFallbackImage';
import { ContactForm } from '@/components/forms/ContactForm';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Về chúng tôi & Liên hệ',
  description:
    'Tìm hiểu về Brotherhood Event và kết nối trực tiếp với đội ngũ sản xuất sự kiện của chúng tôi.',
  alternates: { canonical: '/ve-chung-toi' },
};

const QUICK_CHANNEL_TYPES = new Set([
  'facebook',
  'zalo',
  'instagram',
  'youtube',
  'tiktok',
  'website',
  'other',
]);

function ChannelIcon({ type }: { type: ContactChannel['type'] }) {
  switch (type) {
    case 'email':
      return <Mail className="w-5 h-5 text-deep-ocean-blue shrink-0" aria-hidden="true" />;
    case 'phone':
      return <Phone className="w-5 h-5 text-deep-ocean-blue shrink-0" aria-hidden="true" />;
    case 'address':
      return <MapPin className="w-5 h-5 text-deep-ocean-blue shrink-0" aria-hidden="true" />;
    case 'zalo':
      return <MessageCircle className="w-5 h-5 text-deep-ocean-blue shrink-0" aria-hidden="true" />;
    default:
      return <Globe className="w-5 h-5 text-deep-ocean-blue shrink-0" aria-hidden="true" />;
  }
}

export default async function AboutPage() {
  const channels = await getVisibleContactChannels();
  const detailChannels = channels.filter((c) => !QUICK_CHANNEL_TYPES.has(c.type));
  const quickChannels = channels.filter((c) => QUICK_CHANNEL_TYPES.has(c.type));

  return (
    <>
      <section className="bg-deep-ocean-blue text-on-deep-ocean-blue py-20 lg:py-24 border-b border-dark-outline">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col gap-5">
            <p className="font-label text-label-md text-fire-amber">
              Về Brotherhood Event
            </p>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-deep-ocean-blue text-balance">
              Đội ngũ đứng sau những sự kiện giàu cảm xúc và chuẩn xác.
            </h1>
            <p className="font-body text-body-lg text-dark-on-surface-variant text-pretty">
              Brotherhood Event được thành lập với tinh thần đồng hành tin cậy: kết hợp tư duy sáng tạo, chuyên môn sản xuất trực tiếp và sự tận tâm trong từng chi tiết vận hành.
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="relative w-full aspect-[4/3] rounded overflow-hidden border border-dark-outline">
              <NeutralFallbackImage variant="dark" className="w-full h-full" />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-pure-white py-20 border-b border-border-gray">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="border-t-2 border-deep-ocean-blue pt-5 flex flex-col gap-2">
            <h2 className="font-headline text-title-lg text-ink-black">Tầm nhìn</h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Trở thành đối tác tổ chức và sản xuất sự kiện hàng đầu cho các thương hiệu, cộng đồng nghệ thuật và giải đấu thể thao.
            </p>
          </div>

          <div className="border-t-2 border-deep-ocean-blue pt-5 flex flex-col gap-2">
            <h2 className="font-headline text-title-lg text-ink-black">Sứ mệnh</h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Kiến tạo những không gian trải nghiệm gắn kết con người, nơi mọi ý tưởng sáng tạo được hiện thực hóa chỉn chu.
            </p>
          </div>

          <div className="border-t-2 border-deep-ocean-blue pt-5 flex flex-col gap-2">
            <h2 className="font-headline text-title-lg text-ink-black">Giá trị Cốt lõi</h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Kỷ luật vận hành, minh bạch ngân sách, sáng tạo thực tế và đặt trải nghiệm khán giả làm trung tâm.
            </p>
          </div>
        </div>
      </section>

      <section id="lien-he" className="bg-cloud-white py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-ink-black text-balance">
                Kết nối trực tiếp với Brotherhood Event.
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Chọn kênh liên hệ chính thức hoặc gửi thông tin trực tiếp cho đội ngũ phụ trách dự án.
              </p>
            </div>

            {channels.length === 0 ? (
              <div className="bg-pure-white border border-border-gray rounded p-6">
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Hiện chưa có kênh liên hệ nào được cấu hình.
                </p>
              </div>
            ) : (
              <>
                {detailChannels.length > 0 ? (
                  <div className="bg-pure-white border border-border-gray rounded p-6 flex flex-col gap-4">
                    {detailChannels.map((channel) => {
                      const safeUrl = sanitizeHref(channel.url);
                      return (
                        <div key={channel.id} className="flex items-start gap-4">
                          <ChannelIcon type={channel.type} />
                          <div>
                            <p className="font-label text-label-md text-light-on-surface-variant">
                              {channel.label}
                            </p>
                            {safeUrl ? (
                              <a
                                href={safeUrl}
                                className="font-body text-body-md text-ink-black hover:text-light-secondary transition-colors duration-state-change tabular-nums"
                              >
                                {channel.value}
                              </a>
                            ) : (
                              <p className="font-body text-body-md text-ink-black tabular-nums">
                                {channel.value}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : null}

                {quickChannels.length > 0 ? (
                  <div className="flex flex-col gap-2">
                    <span className="font-label text-label-md text-light-on-surface-variant">
                      Liên kết nhanh đến các trang liên hệ chính thức
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {quickChannels.map((channel) => {
                        const safeUrl = sanitizeHref(channel.url);
                        if (!safeUrl) {
                          return (
                            <div
                              key={channel.id}
                              className="inline-flex items-center justify-between px-4 py-2.5 rounded-sm bg-pure-white border border-border-gray font-label text-label-lg text-ink-black"
                            >
                              <span>{channel.label}</span>
                            </div>
                          );
                        }
                        const isExternal = safeUrl.startsWith('http');
                        return (
                          <a
                            key={channel.id}
                            href={safeUrl}
                            target={isExternal ? '_blank' : undefined}
                            rel={isExternal ? 'noopener noreferrer' : undefined}
                            className="inline-flex items-center justify-between px-4 py-2.5 rounded-sm bg-pure-white border border-border-gray hover:border-electric-blue font-label text-label-lg text-ink-black transition-colors duration-state-change"
                          >
                            <span>{channel.label}</span>
                            <ExternalLink
                              className="w-4 h-4 text-light-secondary shrink-0"
                              aria-hidden="true"
                            />
                          </a>
                        );
                      })}
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </div>

          <div className="lg:col-span-7 bg-pure-white border border-border-gray rounded p-8 flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-headline-md text-ink-black">
                Gửi Mail cho Chúng tôi
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Để lại thông tin dự án hoặc câu hỏi của bạn, chúng tôi sẽ phản hồi trong thời gian sớm nhất.
              </p>
            </div>

            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
