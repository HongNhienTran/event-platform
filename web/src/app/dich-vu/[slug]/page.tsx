import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, FileText } from 'lucide-react';
import { getPublishedServices, getServiceBySlug } from '@/lib/data/services';
import { BlockRenderer } from '@/components/ui/BlockRenderer';
import { NeutralFallbackImage } from '@/components/ui/NeutralFallbackImage';
import { QuoteForm } from '@/components/forms/QuoteForm';

export const revalidate = 300;

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) {
    return { title: 'Không tìm thấy dịch vụ' };
  }

  return {
    title: service.title,
    description: service.summary ?? undefined,
    alternates: { canonical: `/dich-vu/${service.slug}` },
    openGraph: {
      title: service.title,
      description: service.summary ?? undefined,
      images: service.cover_url
        ? [{ url: service.cover_url, alt: service.cover_alt ?? service.title }]
        : undefined,
    },
  };
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [service, allServices] = await Promise.all([
    getServiceBySlug(slug),
    getPublishedServices(),
  ]);

  if (!service) notFound();

  const otherServices = allServices.filter((item) => item.id !== service.id).slice(0, 3);
  const hasContent = Array.isArray(service.content) && service.content.length > 0;

  return (
    <>
      <section className="bg-deep-ocean-blue text-on-deep-ocean-blue py-16 border-b border-dark-outline">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-8">
          <Link
            href="/dich-vu"
            className="inline-flex items-center gap-1 font-label text-label-lg text-dark-on-surface-variant hover:text-on-deep-ocean-blue w-fit transition-colors duration-state-change"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Quay lại Danh sách Dịch vụ</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 flex flex-col gap-4">
              <p className="font-label text-label-md text-fire-amber">
                Dịch vụ
              </p>
              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-deep-ocean-blue text-balance">
                {service.title}
              </h1>
              {service.summary ? (
                <p className="font-body text-body-lg text-dark-on-surface-variant text-pretty">
                  {service.summary}
                </p>
              ) : null}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#nhan-bao-gia"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded bg-light-secondary text-light-on-secondary hover:bg-electric-blue font-label text-label-lg transition-colors duration-state-change"
                >
                  <span>Nhận báo giá dịch vụ</span>
                  <FileText className="w-4 h-4" aria-hidden="true" />
                </a>
                <Link
                  href="/ve-chung-toi#lien-he"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded border border-on-deep-ocean-blue text-on-deep-ocean-blue hover:bg-dark-surface-container font-label text-label-lg transition-colors duration-state-change"
                >
                  <span>Liên hệ trực tiếp</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative w-full aspect-[16/10] rounded overflow-hidden border border-dark-outline">
                {service.cover_url ? (
                  <Image
                    src={service.cover_url}
                    alt={service.cover_alt?.trim() || service.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                ) : (
                  <NeutralFallbackImage variant="dark" className="w-full h-full" />
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {hasContent ? (
        <section className="bg-pure-white py-16 lg:py-24 border-b border-border-gray">
          <div className="max-w-4xl mx-auto px-6">
            <BlockRenderer content={service.content} />
          </div>
        </section>
      ) : null}

      <section id="nhan-bao-gia" className="bg-cloud-white py-16 lg:py-24 border-b border-border-gray">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <span className="font-label text-label-md uppercase text-light-secondary">
              Các dịch vụ khác
            </span>
            <h2 className="font-headline text-headline-md text-ink-black">
              Khám phá thêm giải pháp từ Brotherhood Event
            </h2>

            {otherServices.length > 0 ? (
              <div className="flex flex-col gap-4">
                {otherServices.map((other) => (
                  <Link
                    key={other.id}
                    href={`/dich-vu/${other.slug}`}
                    className="p-4 bg-pure-white border border-border-gray hover:border-electric-blue rounded-md flex items-center gap-4 transition-colors duration-state-change"
                  >
                    <div className="relative w-20 h-16 rounded overflow-hidden shrink-0 bg-cloud-white border border-border-gray">
                      {other.cover_url ? (
                        <Image
                          src={other.cover_url}
                          alt={other.cover_alt?.trim() || other.title}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : (
                        <NeutralFallbackImage showLogo={false} className="w-full h-full" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-headline text-title-md text-ink-black truncate">
                        {other.title}
                      </h3>
                      {other.summary ? (
                        <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-1">
                          {other.summary}
                        </p>
                      ) : null}
                    </div>
                    <ArrowRight className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            ) : (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Hiện chưa có dịch vụ khác được xuất bản.
              </p>
            )}
          </div>

          <div className="lg:col-span-7 bg-pure-white border border-border-gray rounded p-8 flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-headline-md text-ink-black">
                Nhận báo giá dịch vụ
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Điền thông tin cơ bản về quy mô và thời gian dự kiến để nhận đề xuất báo giá chi tiết.
              </p>
            </div>

            <QuoteForm serviceName={service.title} />
          </div>
        </div>
      </section>
    </>
  );
}
