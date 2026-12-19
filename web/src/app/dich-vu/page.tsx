import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { BannerCarousel, type BannerSlide } from '@/components/ui/BannerCarousel';
import { EmptyState } from '@/components/ui/EmptyState';
import { NeutralFallbackImage } from '@/components/ui/NeutralFallbackImage';
import { getPublishedServices } from '@/lib/data/services';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Dịch vụ',
  description:
    'Các giải pháp tổ chức và sản xuất sự kiện trọn gói từ Brotherhood Event.',
  alternates: { canonical: '/dich-vu' },
};

export default async function ServicesPage() {
  const services = await getPublishedServices();

  const slides: BannerSlide[] = services
    .filter((s) => typeof s.cover_url === 'string' && s.cover_url.trim().length > 0)
    .slice(0, 5)
    .map((s) => ({
      id: s.id,
      title: s.title,
      subtitle: s.summary,
      imageUrl: s.cover_url!,
      imageAlt: s.cover_alt?.trim() || s.title,
      href: `/dich-vu/${s.slug}`,
    }));

  return (
    <>
      <section className="bg-deep-ocean-blue text-on-deep-ocean-blue py-16 border-b border-dark-outline">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col gap-4">
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-deep-ocean-blue text-balance">
              Giải pháp sự kiện trọn gói linh hoạt theo mọi quy mô.
            </h1>
            <p className="font-body text-body-lg text-dark-on-surface-variant max-w-prose">
              Chúng tôi đồng hành như một đối tác tích hợp—kết hợp phát triển ý tưởng sáng tạo với dàn dựng sân khấu chuẩn kỹ thuật, chỉ đạo AV và vận hành tại chỗ.
            </p>
          </div>

          <div className="lg:col-span-6">
            <BannerCarousel
              slides={slides}
              ctaLabel="Tìm hiểu dịch vụ"
              emptyTitle="Hiện chưa có dịch vụ nào có ảnh đại diện"
            />
          </div>
        </div>
      </section>

      <section className="bg-pure-white py-16 lg:py-24 border-b border-border-gray">
        <div className="max-w-7xl mx-auto px-6">
          {services.length === 0 ? (
            <EmptyState
              title="Hiện chưa có dịch vụ nào"
              description="Danh sách dịch vụ đang được cập nhật. Quý khách vui lòng quay lại sau hoặc liên hệ trực tiếp để được tư vấn."
              actionLabel="Liên hệ tư vấn"
              actionHref="/ve-chung-toi#lien-he"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
              {services.map((service) => (
                <article
                  key={service.id}
                  className="bg-pure-white border border-border-gray hover:border-electric-blue rounded overflow-hidden flex flex-col h-full transition-colors duration-state-change group"
                >
                  <div className="relative h-56 w-full overflow-hidden bg-cloud-white">
                    {service.cover_url ? (
                      <Image
                        src={service.cover_url}
                        alt={service.cover_alt?.trim() || service.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                      />
                    ) : (
                      <NeutralFallbackImage className="w-full h-full" />
                    )}
                  </div>

                  <div className="p-6 flex flex-col flex-1 justify-between gap-4">
                    <div className="flex flex-col gap-2">
                      <h2 className="font-headline text-title-lg text-ink-black group-hover:text-light-secondary transition-colors duration-state-change">
                        {service.title}
                      </h2>
                      {service.summary ? (
                        <p className="font-body text-body-md text-light-on-surface-variant line-clamp-3">
                          {service.summary}
                        </p>
                      ) : null}
                    </div>
                    <Link
                      href={`/dich-vu/${service.slug}`}
                      className="inline-flex items-center gap-1 font-label text-label-lg text-light-secondary hover:text-deep-ocean-blue w-fit transition-colors duration-state-change"
                    >
                      <span>Tìm hiểu dịch vụ</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="bg-cloud-white py-16">
        <div className="max-w-4xl mx-auto px-6 text-center flex flex-col items-center gap-6">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-ink-black text-balance">
            Bạn đang lên kế hoạch cho hội nghị, lễ ra mắt hay sự kiện trực tiếp sắp tới?
          </h2>
          <p className="font-body text-body-lg text-light-on-surface-variant max-w-2xl">
            Gửi yêu cầu cho đội ngũ sản xuất của chúng tôi để nhận đề xuất phạm vi công việc, tiến độ và phương án kỹ thuật phù hợp.
          </p>
          <Link
            href="/ve-chung-toi#lien-he"
            className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-sm bg-light-secondary text-light-on-secondary hover:bg-deep-ocean-blue font-label text-label-lg transition-colors duration-state-change"
          >
            <span>Bắt đầu trao đổi</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
