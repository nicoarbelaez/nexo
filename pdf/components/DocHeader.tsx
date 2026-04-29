export function DocHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-6 border-b-2 border-gray-800 pb-4">
      <h1 className="text-2xl font-bold tracking-wide text-gray-900 uppercase">
        {title}
      </h1>
      {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
    </div>
  );
}
