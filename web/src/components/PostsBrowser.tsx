'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { PostType } from '@/types/database';
import type { PostSummary } from '@/lib/data/posts';
import { formatDateVN } from '@/lib/date';
import { NeutralFallbackImage } from './ui/NeutralFallbackImage';
import { EmptyState } from './ui/EmptyState';

type FilterType = 'all' | PostType;

const POST_TYPE_LABELS: Record<PostType, string> = {
  project: 'Dự án',
  event: 'Sự kiện',
};

const FILTERS: { id: FilterType; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'project', label: 'Dự án' },
  { id: 'event', label: 'Sự kiện' },
];

export function PostsBrowser({ posts }: { posts: PostSummary[] }) {
  const [activeType, setActiveType] = useState<FilterType>('all');

  const featuredPost = posts[0] ?? null;

  const filteredPosts = useMemo(() => {
    if (activeType === 'all') return posts;
    return posts.filter((p) => p.type === activeType);
  }, [activeType, posts]);

  if (posts.length === 0) {
    return (
      <section className="bg-pure-white py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6">
          <EmptyState
            title="Chưa có bài viết nào"
            description="Các bài viết về dự án và sự kiện sẽ được cập nhật tại đây."
          />
        </div>
      </section>
    );
  }

  return (
    <>
      {featuredPost ? (
        <section className="bg-pure-white py-12 border-b border-border-gray">
          <div className="max-w-7xl mx-auto px-6">
            <Link
              href={`/bai-viet/${featuredPost.slug}`}
              className="group grid grid-cols-1 lg:grid-cols-12 gap-8 bg-cloud-white border border-border-gray hover:border-electric-blue rounded-lg overflow-hidden transition-colors duration-state-change"
            >
              <div className="lg:col-span-7 relative min-h-64 lg:min-h-80 bg-pure-white">
                {featuredPost.cover_url ? (
                  <Image
                    src={featuredPost.cover_url}
                    alt={featuredPost.cover_alt?.trim() || featuredPost.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                  />
                ) : (
                  <NeutralFallbackImage className="w-full h-full" />
                )}
              </div>
              <div className="lg:col-span-5 p-8 flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-1 rounded-full bg-deep-ocean-blue text-on-deep-ocean-blue font-label text-label-sm uppercase">
                      Bài nổi bật
                    </span>
                    <span className="font-label text-label-md uppercase text-light-secondary">
                      {POST_TYPE_LABELS[featuredPost.type]}
                    </span>
                    {featuredPost.published_at ? (
                      <span className="font-body text-body-sm text-muted-gray tabular-nums">
                        · {formatDateVN(featuredPost.published_at)}
                      </span>
                    ) : null}
                  </div>
                  <h2 className="font-headline text-headline-md text-ink-black group-hover:text-light-secondary transition-colors duration-state-change">
                    {featuredPost.title}
                  </h2>
                  {featuredPost.excerpt ? (
                    <p className="font-body text-body-md text-light-on-surface-variant line-clamp-3">
                      {featuredPost.excerpt}
                    </p>
                  ) : null}
                </div>
                <span className="inline-flex items-center gap-1 font-label text-label-lg text-light-secondary">
                  <span>Đọc bài viết</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>
            </Link>
          </div>
        </section>
      ) : null}

      <section className="bg-cloud-white py-6 border-b border-border-gray">
        <div className="max-w-7xl mx-auto px-6 flex flex-wrap items-center gap-2">
          <span className="font-label text-label-md text-light-on-surface-variant mr-1">
            Chuyên mục:
          </span>
          {FILTERS.map((filter) => {
            const active = activeType === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => setActiveType(filter.id)}
                className={`px-4 py-1.5 rounded-sm font-label text-label-md transition-colors duration-state-change ${
                  active
                    ? 'bg-deep-ocean-blue text-on-deep-ocean-blue'
                    : 'bg-pure-white border border-border-gray text-ink-black hover:border-electric-blue'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="bg-pure-white py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6">
          {filteredPosts.length === 0 ? (
            <EmptyState
              title="Chưa có bài viết trong chuyên mục này"
              description="Hãy chọn chuyên mục khác để xem các bài viết đã xuất bản."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
              {filteredPosts.map((post) => (
                <article
                  key={post.id}
                  className="group bg-pure-white border border-border-gray hover:border-electric-blue rounded-md overflow-hidden flex flex-col h-full transition-colors duration-state-change"
                >
                  <div className="relative h-56 w-full overflow-hidden bg-cloud-white">
                    {post.cover_url ? (
                      <Image
                        src={post.cover_url}
                        alt={post.cover_alt?.trim() || post.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                      />
                    ) : (
                      <NeutralFallbackImage className="w-full h-full" />
                    )}
                  </div>

                  <div className="p-6 flex flex-col flex-1 justify-between gap-4">
                    <div className="flex flex-col gap-1">
                      <span className="font-label text-label-md uppercase text-light-secondary tabular-nums">
                        {POST_TYPE_LABELS[post.type]}
                        {post.published_at ? ` · ${formatDateVN(post.published_at)}` : ''}
                      </span>
                      <h3 className="font-headline text-title-lg text-ink-black group-hover:text-light-secondary transition-colors duration-state-change">
                        {post.title}
                      </h3>
                      {post.excerpt ? (
                        <p className="font-body text-body-md text-light-on-surface-variant line-clamp-3">
                          {post.excerpt}
                        </p>
                      ) : null}
                    </div>

                    <Link
                      href={`/bai-viet/${post.slug}`}
                      className="inline-flex items-center gap-1 font-label text-label-lg text-light-secondary hover:text-deep-ocean-blue w-fit transition-colors duration-state-change"
                    >
                      <span>Đọc bài viết</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
