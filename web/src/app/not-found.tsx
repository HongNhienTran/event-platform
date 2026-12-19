import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="py-24 bg-pure-white">
      <div className="max-w-3xl mx-auto px-6 text-center flex flex-col items-center gap-6">
        <span className="px-4 py-1 rounded-full bg-primary-tint text-deep-ocean-blue font-label text-label-md uppercase">
          404 · Không tìm thấy trang
        </span>
        <h1 className="font-headline text-headline-lg text-ink-black">
          Nội dung không tồn tại hoặc chưa được xuất bản
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
          Đường dẫn bạn truy cập không khả dụng. Hãy quay về Trang chủ hoặc khám phá danh sách Sự kiện và Dịch vụ của Brotherhood Event.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/"
            className="px-8 py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-electric-blue font-label text-label-lg transition-colors duration-state-change"
          >
            Về Trang chủ
          </Link>
          <Link
            href="/su-kien"
            className="px-8 py-2 rounded border border-deep-ocean-blue text-deep-ocean-blue hover:bg-primary-tint font-label text-label-lg transition-colors duration-state-change"
          >
            Xem Sự kiện
          </Link>
        </div>
      </div>
    </section>
  );
}
