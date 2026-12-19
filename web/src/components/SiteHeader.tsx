'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { href: '/', label: 'Trang chủ' },
  { href: '/dich-vu', label: 'Dịch vụ' },
  { href: '/su-kien', label: 'Sự kiện' },
  { href: '/bai-viet', label: 'Bài viết' },
  { href: '/ve-chung-toi', label: 'Về chúng tôi' },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-50 bg-deep-ocean-blue text-on-deep-ocean-blue border-b border-dark-outline">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between gap-6">
        <Link
          href="/"
          className="flex items-center gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-electric-blue rounded-sm"
          onClick={() => setMobileOpen(false)}
        >
          <Image
            src="/logo.jpg"
            alt="Logo Brotherhood Event"
            width={36}
            height={36}
            priority
            className="w-9 h-9 rounded-sm object-cover border border-dark-outline"
          />
          <span className="font-headline text-title-md text-on-deep-ocean-blue tracking-tight">
            BROTHERHOOD EVENT
          </span>
        </Link>

        <nav aria-label="Điều hướng chính" className="hidden lg:flex items-center gap-8">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`font-label text-label-lg py-1 transition-colors duration-state-change ${
                  active
                    ? 'text-on-deep-ocean-blue border-b-2 border-fire-amber'
                    : 'text-dark-on-surface-variant hover:text-on-deep-ocean-blue'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-4">
          <Link
            href="/ve-chung-toi#lien-he"
            className="hidden sm:inline-flex items-center justify-center gap-2 px-5 py-2 rounded-sm bg-light-secondary text-light-on-secondary hover:bg-electric-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-blue transition-colors duration-state-change ease-state-change font-label text-label-lg"
          >
            Trao đổi ngay
          </Link>
          <button
            type="button"
            aria-label={mobileOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-dark-outline text-on-deep-ocean-blue hover:bg-dark-surface-container transition-colors duration-state-change"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="lg:hidden bg-dark-surface-alt border-t border-dark-outline px-6 py-6">
          <nav className="flex flex-col gap-4" aria-label="Điều hướng di động">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={`font-label text-label-lg ${
                    active ? 'text-on-deep-ocean-blue' : 'text-dark-on-surface-variant'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/ve-chung-toi#lien-he"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center px-6 py-2 rounded bg-light-secondary text-light-on-secondary font-label text-label-lg mt-2"
            >
              Trao đổi ngay
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
