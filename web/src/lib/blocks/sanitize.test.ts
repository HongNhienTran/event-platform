import { describe, expect, it } from 'vitest';
import { getSafeVideoEmbedUrl, sanitizeHref } from '@/lib/blocks/sanitize';

describe('sanitizeHref', () => {
  it('chặn javascript:, data:, vbscript: và protocol-relative', () => {
    expect(sanitizeHref('javascript:alert(1)')).toBeNull();
    expect(sanitizeHref('  JaVaScRiPt:alert(1)  ')).toBeNull();
    expect(sanitizeHref('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(sanitizeHref('//evil.example/path')).toBeNull();
  });

  it('cho phép https, http, mailto, tel và đường dẫn nội bộ', () => {
    expect(sanitizeHref('https://brotherhood.vn/su-kien')).toBe('https://brotherhood.vn/su-kien');
    expect(sanitizeHref('/dich-vu/fan-meeting')).toBe('/dich-vu/fan-meeting');
    expect(sanitizeHref('mailto:test@example.com')).toBe('mailto:test@example.com');
    expect(sanitizeHref('tel:+84901234567')).toBe('tel:+84901234567');
  });
});

describe('getSafeVideoEmbedUrl', () => {
  it('chuyển YouTube sang youtube-nocookie.com và Vimeo sang player.vimeo.com', () => {
    expect(getSafeVideoEmbedUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe(
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
    );
    expect(getSafeVideoEmbedUrl('https://youtu.be/dQw4w9WgXcQ')).toBe(
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
    );
    expect(getSafeVideoEmbedUrl('https://vimeo.com/123456789')).toBe(
      'https://player.vimeo.com/video/123456789',
    );
  });

  it('từ chối nguồn video không phải YouTube hoặc Vimeo', () => {
    expect(getSafeVideoEmbedUrl('https://evil.example/video.mp4')).toBeNull();
    expect(getSafeVideoEmbedUrl('javascript:alert(1)')).toBeNull();
  });
});
