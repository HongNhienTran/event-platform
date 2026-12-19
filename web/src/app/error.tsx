'use client';

import Link from 'next/link';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="py-24 bg-pure-white">
      <div className="max-w-3xl mx-auto px-6 text-center flex flex-col items-center gap-6">
        <span className="px-4 py-1 rounded-full bg-red-tint text-flame-red font-label text-label-md uppercase">
          Lỗi kết nối dữ liệu
        </span>
        <h1 className="font-headline text-headline-lg text-ink-black">
          Không thể tải dữ liệu lúc này
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
          Hệ thống đang gặp sự cố khi kết nối đến máy chủ dữ liệu. Vui lòng thử tải lại trang hoặc quay về Trang chủ.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => reset()}
            className="px-8 py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-electric-blue font-label text-label-lg transition-colors duration-state-change"
          >
            Thử lại
          </button>
          <Link
            href="/"
            className="px-8 py-2 rounded border border-deep-ocean-blue text-deep-ocean-blue hover:bg-primary-tint font-label text-label-lg transition-colors duration-state-change"
          >
            Về Trang chủ
          </Link>
        </div>
      </div>
    </section>
  );
}
