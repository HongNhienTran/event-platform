import type { Metadata } from 'next';
import { PostsBrowser } from '@/components/PostsBrowser';
import { getPublishedPosts } from '@/lib/data/posts';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Bài viết',
  description:
    'Tổng hợp các dự án đã triển khai, câu chuyện hậu trường và tin tức sự kiện từ Brotherhood Event.',
  alternates: { canonical: '/bai-viet' },
};

export default async function PostsPage() {
  const posts = await getPublishedPosts();

  return (
    <>
      <section className="bg-pure-white py-16 border-b border-border-gray">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-4">
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-ink-black text-balance max-w-3xl">
            Câu chuyện sản xuất và những dự án đã thực hiện.
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant max-w-2xl">
            Tổng hợp các sự kiện cộng đồng, lễ hội, chương trình giao lưu và dấu ấn thực tế do Brotherhood Event triển khai.
          </p>
        </div>
      </section>

      <PostsBrowser posts={posts} />
    </>
  );
}
