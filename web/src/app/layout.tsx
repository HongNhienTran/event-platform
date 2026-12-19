import type { Metadata } from 'next';
import { Be_Vietnam_Pro, Inter } from 'next/font/google';
import './globals.css';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { getVisibleContactChannels, type ContactChannel } from '@/lib/data/contact';

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['600', '700', '800'],
  variable: '--font-display-base',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Brotherhood Event — Tổ chức & Sản xuất Sự kiện Chuyên nghiệp',
    template: '%s — Brotherhood Event',
  },
  description:
    'Brotherhood Event đồng hành cùng doanh nghiệp và thương hiệu để hoạch định, thiết kế và sản xuất hội nghị, kích hoạt thương hiệu và sự kiện trực tiếp.',
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    siteName: 'Brotherhood Event',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let channels: ContactChannel[] = [];
  try {
    channels = await getVisibleContactChannels();
  } catch {
    channels = [];
  }

  return (
    <html lang="vi" className={`${beVietnamPro.variable} ${inter.variable}`}>
      <body className="bg-light-surface text-light-on-surface font-body antialiased min-h-screen flex flex-col selection:bg-primary-tint selection:text-deep-ocean-blue">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter channels={channels} />
      </body>
    </html>
  );
}
