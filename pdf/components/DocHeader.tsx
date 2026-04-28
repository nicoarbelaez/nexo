export function DocHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="border-b-2 border-gray-800 pb-4 mb-6">
      <h1 className="text-2xl font-bold text-gray-900 uppercase tracking-wide">
        {title}
      </h1>
      {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
    </div>
  );
}
