import Link from 'next/link';

interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
}: EmptyStateProps) {
  return (
    <div className="rounded border border-border-gray bg-cloud-white/70 px-6 py-12 text-center flex flex-col items-center gap-3">
      <div className="flex flex-col gap-1.5 max-w-md">
        <p className="font-headline text-title-lg text-ink-black">{title}</p>
        {description ? (
          <p className="font-body text-body-sm text-light-on-surface-variant">
            {description}
          </p>
        ) : null}
      </div>
      {actionLabel && actionHref ? (
        <Link
          href={actionHref}
          className="mt-2 inline-flex items-center justify-center px-5 py-2.5 rounded-sm bg-light-secondary text-light-on-secondary hover:bg-electric-blue font-label text-label-md transition-colors duration-state-change"
        >
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}
