interface EmptyStateProps {
  title: string;
  description?: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="px-6 py-12 text-center flex flex-col items-center gap-1.5">
      <p className="font-headline text-title-md text-ink-black">{title}</p>
      {description ? (
        <p className="font-body text-body-sm text-light-on-surface-variant max-w-md">
          {description}
        </p>
      ) : null}
    </div>
  );
}
