'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { NeutralFallbackImage } from './NeutralFallbackImage';

export interface BannerSlide {
  id: string;
  title: string;
  subtitle?: string | null;
  imageUrl: string;
  imageAlt: string;
  href: string;
  badgeLabel?: string;
  badgeTone?: 'live' | 'upcoming' | 'ended';
}

interface BannerCarouselProps {
  slides: BannerSlide[];
  ctaLabel: string;
  emptyTitle?: string;
}

export function BannerCarousel({ slides, ctaLabel, emptyTitle }: BannerCarouselProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (slides.length === 0) {
    return (
      <div className="relative w-full aspect-[4/3] rounded overflow-hidden border border-dark-outline">
        <NeutralFallbackImage variant="dark" className="w-full h-full" />
        {emptyTitle ? (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-deep-ocean-blue/90 to-transparent p-6">
            <p className="font-body text-body-sm text-dark-on-surface-variant">
              {emptyTitle}
            </p>
          </div>
        ) : null}
      </div>
    );
  }

  const current = slides[index % slides.length] ?? slides[0];
  if (!current) return null;

  const badgeClass =
    current.badgeTone === 'live'
      ? 'bg-flame-red text-pure-white'
      : current.badgeTone === 'upcoming'
        ? 'bg-electric-blue text-pure-white'
        : 'bg-dark-surface-container text-dark-on-surface-variant';

  return (
    <div className="relative w-full aspect-[4/3] lg:aspect-[16/10] rounded overflow-hidden border border-dark-outline bg-dark-surface-alt group">
      <Image
        src={current.imageUrl}
        alt={current.imageAlt}
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 50vw"
        className="object-cover transition-transform duration-surface-enter ease-surface-enter"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-deep-ocean-blue via-deep-ocean-blue/50 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 p-6 lg:p-8 flex flex-col gap-2">
        {current.badgeLabel ? (
          <span
            className={`w-fit px-2 py-1 rounded-full font-label text-label-sm uppercase ${badgeClass}`}
          >
            {current.badgeLabel}
          </span>
        ) : null}
        <h2 className="font-headline text-title-lg lg:text-headline-sm text-on-deep-ocean-blue line-clamp-2">
          {current.title}
        </h2>
        {current.subtitle ? (
          <p className="font-body text-body-sm text-dark-on-surface-variant line-clamp-2">
            {current.subtitle}
          </p>
        ) : null}
        <Link
          href={current.href}
          className="inline-flex items-center gap-1 font-label text-label-lg text-fire-amber hover:text-on-deep-ocean-blue w-fit transition-colors duration-state-change"
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      {slides.length > 1 ? (
        <>
          <div className="absolute top-4 right-4 flex items-center gap-1">
            <button
              type="button"
              aria-label="Ảnh trước"
              onClick={() => setIndex((prev) => (prev - 1 + slides.length) % slides.length)}
              className="w-9 h-9 rounded-full bg-deep-ocean-blue/80 border border-dark-outline text-on-deep-ocean-blue hover:bg-electric-blue flex items-center justify-center transition-colors duration-state-change"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Ảnh tiếp theo"
              onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
              className="w-9 h-9 rounded-full bg-deep-ocean-blue/80 border border-dark-outline text-on-deep-ocean-blue hover:bg-electric-blue flex items-center justify-center transition-colors duration-state-change"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <div className="absolute bottom-4 right-4 flex items-center gap-1.5">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`Chọn slide ${idx + 1}`}
                onClick={() => setIndex(idx)}
                className={`h-2 rounded-full transition-all duration-state-change ${
                  idx === index % slides.length
                    ? 'w-6 bg-fire-amber'
                    : 'w-2 bg-dark-on-surface-variant/50'
                }`}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
