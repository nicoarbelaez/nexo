type EntityListHeadingProps = {
  title: string;
  description?: string;
};

/** Static list/page title. Server Component — do not wrap in `'use client'`. */
export function EntityListHeading({ title, description }: EntityListHeadingProps) {
  return (
    <div className="space-y-1">
      <h1 className="font-sans text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
      {description ? <p className="text-muted-foreground text-sm">{description}</p> : null}
    </div>
  );
}
