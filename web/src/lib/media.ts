import { MEDIA_BUCKET } from './constants';

/**
 * Dựng URL công khai cho ảnh trong Supabase Storage bucket `media` từ `media.path`.
 */
export function getMediaPublicUrl(
  path: string | null | undefined,
  supabaseUrl: string | undefined = process.env.NEXT_PUBLIC_SUPABASE_URL,
): string | null {
  if (!path) return null;
  const trimmed = path.trim();
  if (!trimmed) return null;

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  if (!supabaseUrl) return null;
  const base = supabaseUrl.replace(/\/+$/, '');
  const cleanPath = trimmed.replace(/^\/+/, '');
  const encodedPath = cleanPath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');

  return `${base}/storage/v1/object/public/${MEDIA_BUCKET}/${encodedPath}`;
}
