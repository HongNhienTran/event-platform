import type { NextConfig } from 'next';

function getSupabaseRemotePatterns(): NonNullable<NextConfig['images']>['remotePatterns'] {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!supabaseUrl) return [];

  try {
    const parsed = new URL(supabaseUrl);
    return [
      {
        protocol: parsed.protocol.replace(':', '') as 'http' | 'https',
        hostname: parsed.hostname,
        port: parsed.port,
        pathname: '/storage/v1/object/public/**',
      },
    ];
  } catch {
    return [];
  }
}

const nextConfig: NextConfig = {
  images: {
    remotePatterns: getSupabaseRemotePatterns(),
  },
};

export default nextConfig;
