import Image from 'next/image';

interface NeutralFallbackImageProps {
  variant?: 'dark' | 'light';
  showLogo?: boolean;
  className?: string;
}

export function NeutralFallbackImage({
  variant = 'light',
  showLogo = true,
  className = '',
}: NeutralFallbackImageProps) {
  const bgClass =
    variant === 'dark'
      ? 'bg-gradient-to-br from-deep-ocean-blue via-dark-surface-alt to-dark-surface-container'
      : 'bg-gradient-to-br from-cloud-white via-primary-tint/50 to-border-gray/70';

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${bgClass} ${className}`}
      aria-hidden="true"
    >
      {showLogo ? (
        <div className="relative flex items-center gap-2.5 opacity-70">
          <Image
            src="/logo.jpg"
            alt=""
            width={36}
            height={36}
            className="w-9 h-9 rounded-sm object-cover border border-dark-outline/30"
          />
          <span
            className={`font-headline text-label-md tracking-wide ${
              variant === 'dark' ? 'text-dark-on-surface-variant' : 'text-deep-ocean-blue'
            }`}
          >
            BROTHERHOOD EVENT
          </span>
        </div>
      ) : null}
    </div>
  );
}
