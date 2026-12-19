import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Calendar, MapPin } from 'lucide-react';
import { getHomeBanner } from '@/lib/data/home';
import { getPublishedServices } from '@/lib/data/services';
import { getGroupedEvents } from '@/lib/data/events';
import { getPublishedPosts } from '@/lib/data/posts';
import { EVENT_PHASE_LABELS, type EventRow } from '@/lib/events/grouping';
import { formatDateVN, formatEventRangeVN } from '@/lib/date';
import { sanitizeHref } from '@/lib/blocks/sanitize';
import { NeutralFallbackImage } from '@/components/ui/NeutralFallbackImage';
import { EmptyState } from '@/components/ui/EmptyState';

export const revalidate = 60;

const VALUE_PILLARS = [
  {
    title: 'Định hướng Sáng tạo',
    description:
      'Ý tưởng không gian nguyên bản và hệ thống thị giác đồng bộ với bản sắc thương hiệu của bạn.',
  },
  {
    title: 'Chuyên môn Sản xuất',
    description:
      'Đội ngũ đạo diễn kỹ thuật nội bộ, bản vẽ CAD sân khấu và hệ thống AV chuẩn phát sóng.',
  },
  {
    title: 'Thực thi Chuyên nghiệp',
    description:
      'Kỷ luật kịch bản điều phối, kiểm soát rủi ro và phối hợp nhịp nhàng giữa mọi nhà thầu.',
  },
  {
    title: 'Bàn giao Tin cậy',
    description:
      'Ngân sách minh bạch, tiến độ cam kết và sự điềm tĩnh trong suốt ngày diễn ra chương trình.',
  },
] as const;

export default async function HomePage() {
  const [homeBanner, services, eventsData, posts] = await Promise.all([
    getHomeBanner(),
    getPublishedServices(),
    getGroupedEvents(),
    getPublishedPosts(),
  ]);

  const bannerLink = sanitizeHref(homeBanner?.linkUrl);
  const heroHeading =
    homeBanner?.heading?.trim() ||
    'CHÚNG TÔI KIẾN TẠO NHỮNG TRẢI NGHIỆM GẮN KẾT CON NGƯỜI.';
  const heroSubheading =
    homeBanner?.subheading?.trim() ||
    'Brotherhood Event đồng hành cùng các doanh nghiệp và thương hiệu để hoạch định, thiết kế và sản xuất những hội nghị, sự kiện kích hoạt thương hiệu và chương trình trực tiếp giàu sức lan tỏa.';

  const featuredCandidates = [
    ...eventsData.grouped.ongoing,
    ...eventsData.grouped.upcoming,
    ...eventsData.grouped.ended,
  ];
  const featuredEvents: EventRow[] = [
    ...featuredCandidates.filter((e) => e.is_featured),
    ...featuredCandidates.filter((e) => !e.is_featured),
  ].slice(0, 3);

  const visibleServices = services.slice(0, 6);
  const latestPosts = posts.slice(0, 3);

  return (
    <>
      {/* 1. Hero Section */}
      <section className="relative bg-deep-ocean-blue text-on-deep-ocean-blue overflow-hidden">
        {homeBanner?.imageUrl ? (
          <div className="absolute inset-0">
            <Image
              src={homeBanner.imageUrl}
              alt={homeBanner.imageAlt}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-deep-ocean-blue via-deep-ocean-blue/85 to-deep-ocean-blue/45" />
          </div>
        ) : (
          <div
            className="absolute inset-0 opacity-20"
            aria-hidden="true"
            style={{
              backgroundImage:
                'radial-gradient(circle at 80% 25%, #0B7CDB 0%, transparent 48%), radial-gradient(circle at 15% 85%, #E49F2D 0%, transparent 38%)',
            }}
          />
        )}

        <div className="relative max-w-7xl mx-auto px-6 py-20 lg:py-28">
          <div className="max-w-3xl flex flex-col gap-6">
            <p className="font-label text-label-md text-fire-amber tracking-wide">
              Tổ chức &amp; Sản xuất Sự kiện Toàn diện
            </p>

            <h1 className="font-display text-display-xl-mobile md:text-display-xl text-on-deep-ocean-blue text-balance">
              {heroHeading}
            </h1>

            <p className="font-body text-body-lg text-dark-on-surface-variant max-w-2xl text-pretty">
              {heroSubheading}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href={bannerLink ?? '/su-kien'}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-sm bg-light-secondary text-light-on-secondary hover:bg-electric-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue transition-colors duration-state-change ease-state-change font-label text-label-lg"
              >
                <span>{bannerLink ? 'Tìm hiểu ngay' : 'Khám phá Sự kiện'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <Link
                href="/dich-vu"
                className="inline-flex items-center justify-center px-7 py-3.5 rounded-sm border border-on-deep-ocean-blue/70 text-on-deep-ocean-blue hover:bg-dark-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue transition-colors duration-state-change ease-state-change font-label text-label-lg"
              >
                Dịch vụ của chúng tôi
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Company Introduction */}
      <section className="bg-pure-white py-20 lg:py-28 border-b border-border-gray">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col gap-5">
            <h2 className="font-headline text-display-lg-mobile md:text-display-lg text-ink-black text-balance">
              Tư duy sáng tạo song hành cùng năng lực sản xuất chuẩn xác.
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              Từ ý tưởng không gian ban đầu đến khoảnh khắc điều phối trực tiếp trên sân khấu, Brotherhood Event kết hợp chặt chẽ giữa chiến lược tổ chức, thiết kế sân khấu kiến trúc và chỉ đạo kỹ thuật.
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Mỗi sự kiện đều được xây dựng xoay quanh sự kết nối con người—tầm nhìn thông thoáng, luồng di chuyển hợp lý và sự vận hành điềm tĩnh, tin cậy phía sau hậu trường.
            </p>
            <div className="pt-2">
              <Link
                to-href="/ve-chung-toi"
                href="/ve-chung-toi"
                className="inline-flex items-center gap-2 font-label text-label-lg text-light-secondary hover:text-deep-ocean-blue transition-colors duration-state-change"
              >
                <span>Tìm hiểu thêm về chúng tôi</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative w-full aspect-[4/3] rounded overflow-hidden border border-border-gray">
              <NeutralFallbackImage className="w-full h-full" />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Services */}
      <section className="bg-cloud-white py-20 lg:py-24 border-b border-border-gray">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border-gray pb-6">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-ink-black text-balance max-w-2xl">
              Giải pháp sự kiện trọn gói linh hoạt theo mọi quy mô.
            </h2>
            <Link
              href="/dich-vu"
              className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-secondary hover:text-deep-ocean-blue w-fit shrink-0"
            >
              <span>Xem tất cả dịch vụ</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {visibleServices.length === 0 ? (
            <EmptyState
              title="Hiện chưa có dịch vụ nào"
              description="Các gói dịch vụ của Brotherhood Event đang được cập nhật."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {visibleServices.map((service) => (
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
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                      />
                    ) : (
                      <NeutralFallbackImage className="w-full h-full" />
                    )}
                  </div>
                  <div className="p-6 flex flex-col flex-1 justify-between gap-4">
                    <div className="flex flex-col gap-2">
                      <h3 className="font-headline text-title-lg text-ink-black group-hover:text-light-secondary transition-colors duration-state-change">
                        {service.title}
                      </h3>
                      {service.summary ? (
                        <p className="font-body text-body-md text-light-on-surface-variant line-clamp-3">
                          {service.summary}
                        </p>
                      ) : null}
                    </div>
                    <Link
                      href={`/dich-vu/${service.slug}`}
                      className="inline-flex items-center gap-1 font-label text-label-lg text-light-secondary hover:text-deep-ocean-blue w-fit"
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

      {/* 4. Featured Events */}
      <section className="bg-pure-white py-20 lg:py-24 border-b border-border-gray">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border-gray pb-6">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-ink-black text-balance">
              Sự kiện Nổi bật
            </h2>
            <Link
              href="/su-kien"
              className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-secondary hover:text-deep-ocean-blue w-fit shrink-0"
            >
              <span>Xem tất cả sự kiện</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {featuredEvents.length === 0 ? (
            <EmptyState
              title="Hiện chưa có sự kiện nào"
              description="Các sự kiện đang và sắp diễn ra sẽ được cập nhật tại đây."
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {featuredEvents.map((ev) => {
                const phase = ev.phase ?? 'upcoming';
                const phaseLabel = EVENT_PHASE_LABELS[phase];
                return (
                  <Link
                    key={ev.id}
                    href={`/su-kien/${ev.slug}`}
                    className="group bg-pure-white border border-border-gray hover:border-electric-blue rounded overflow-hidden flex flex-col h-full transition-colors duration-state-change"
                  >
                    <div className="relative h-60 w-full overflow-hidden bg-cloud-white">
                      {ev.cover_url ? (
                        <Image
                          src={ev.cover_url}
                          alt={ev.cover_alt?.trim() || ev.title}
                          fill
                          sizes="(max-width: 1024px) 100vw, 33vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                        />
                      ) : (
                        <NeutralFallbackImage className="w-full h-full" />
                      )}
                    </div>
                    <div className="p-6 flex flex-col flex-1 justify-between gap-4">
                      <div className="flex flex-col gap-1.5">
                        <span className="font-label text-label-md text-light-secondary">
                          {phaseLabel}
                        </span>
                        <h3 className="font-headline text-title-lg text-ink-black group-hover:text-light-secondary transition-colors duration-state-change">
                          {ev.title}
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{formatEventRangeVN(ev.start_at, ev.end_at)}</span>
                        </p>
                        {ev.location ? (
                          <p className="font-body text-body-sm text-light-on-surface-variant flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span className="line-clamp-1">{ev.location}</span>
                          </p>
                        ) : null}
                      </div>
                      <span className="font-label text-label-lg text-light-secondary inline-flex items-center gap-1">
                        <span>Xem chi tiết sự kiện</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 5. Latest Posts */}
      <section className="bg-cloud-white py-20 lg:py-24 border-b border-border-gray">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border-gray pb-6">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-ink-black text-balance max-w-2xl">
              Bài viết &amp; Dự án mới nhất
            </h2>
            <Link
              href="/bai-viet"
              className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-secondary hover:text-deep-ocean-blue w-fit shrink-0"
            >
              <span>Xem tất cả bài viết</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {latestPosts.length === 0 ? (
            <EmptyState
              title="Chưa có bài viết nào"
              description="Các bài viết về dự án và sự kiện sẽ sớm được đăng tải."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {latestPosts.map((post) => (
                <Link
                  key={post.id}
                  href={`/bai-viet/${post.slug}`}
                  className="group bg-pure-white border border-border-gray hover:border-electric-blue rounded overflow-hidden flex flex-col h-full transition-colors duration-state-change"
                >
                  <div className="relative h-52 w-full overflow-hidden bg-pure-white">
                    {post.cover_url ? (
                      <Image
                        src={post.cover_url}
                        alt={post.cover_alt?.trim() || post.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                      />
                    ) : (
                      <NeutralFallbackImage className="w-full h-full" />
                    )}
                  </div>
                  <div className="p-6 flex flex-col flex-1 justify-between gap-2">
                    <div className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-light-secondary tabular-nums">
                        {post.type === 'event' ? 'Sự kiện' : 'Dự án'}
                        {post.published_at ? ` · ${formatDateVN(post.published_at)}` : ''}
                      </span>
                      <h3 className="font-headline text-title-lg text-ink-black group-hover:text-light-secondary transition-colors duration-state-change">
                        {post.title}
                      </h3>
                      {post.excerpt ? (
                        <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                          {post.excerpt}
                        </p>
                      ) : null}
                    </div>
                    <span className="inline-flex items-center gap-1 font-label text-label-lg text-light-secondary pt-1">
                      <span>Đọc bài viết</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. Why Brotherhood Event — clean editorial top-rule grid (no AI card boxes) */}
      <section className="bg-pure-white py-20 lg:py-28 border-b border-border-gray">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-12">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-ink-black text-balance max-w-2xl">
            Vững vàng cho mọi khoảnh khắc trực tiếp quan trọng.
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {VALUE_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="border-t-2 border-deep-ocean-blue pt-5 flex flex-col gap-2.5"
              >
                <h3 className="font-headline text-title-lg text-ink-black">
                  {pillar.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Call-to-Action Section */}
      <section className="bg-deep-ocean-blue text-on-deep-ocean-blue py-20 lg:py-28">
        <div className="max-w-4xl mx-auto px-6 text-center flex flex-col items-center gap-6">
          <h2 className="font-display text-display-lg-mobile md:text-display-lg text-on-deep-ocean-blue text-balance">
            HÃY CÙNG TẠO NÊN ĐIỀU KHÓ QUÊN.
          </h2>
          <p className="font-body text-body-lg text-dark-on-surface-variant max-w-2xl text-pretty">
            Chia sẻ kế hoạch hội nghị, lễ ra mắt sản phẩm hoặc sự kiện doanh nghiệp sắp tới của bạn. Đội ngũ sản xuất của chúng tôi sẽ đồng hành cùng bạn.
          </p>
          <Link
            href="/ve-chung-toi#lien-he"
            className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-sm bg-light-secondary text-light-on-secondary hover:bg-electric-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue transition-colors duration-state-change ease-state-change font-label text-label-lg"
          >
            <span>Bắt đầu trao đổi</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
