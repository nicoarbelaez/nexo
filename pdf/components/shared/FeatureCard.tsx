import * as Icons from '@/pdf/components/icons';
import type { FeatureIcon } from '@/pdf/schemas/quote';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface FeatureCardProps {
  title: string;
  icon: FeatureIcon;
  items: string[];
}

export function FeatureCard({ title, icon, items }: FeatureCardProps) {
  const IconComponent = {
    bot: Icons.Bot,
    package: Icons.Package,
    store: Icons.Store,
  }[icon];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-2 text-blue-600">
        {IconComponent && <IconComponent size={16} />}
        <h4 className="text-xs font-bold tracking-wider text-slate-900 uppercase">
          {title}
        </h4>
      </div>

      <ul className="space-y-1.5 text-[10px] leading-tight text-slate-600">
        {items.map((item, index) => (
          <li key={index} className="flex items-start gap-1.5">
            <Icons.Check
              size={12}
              className="mt-0.5 shrink-0 text-emerald-500"
            />

            <span className="flex-1">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  p: ({ children }) => <>{children}</>,
                  strong: ({ children }) => (
                    <strong className="font-semibold text-slate-800">
                      {children}
                    </strong>
                  ),
                }}
              >
                {item}
              </ReactMarkdown>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
