import type { ComponentType } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import * as Icons from '@/pdf/components/icons';
import type { IconListIcon } from '@/pdf/schemas/quote';

type IconProps = { size?: number; className?: string };

const ICON_MAP: Record<IconListIcon, ComponentType<IconProps>> = {
  shield: Icons.Shield,
  tool: Icons.Wrench,
  'refresh-cw': Icons.RefreshCw,
  'alert-circle': Icons.AlertCircle,
};

type Props = {
  title: string;
  items: Array<{ icon: IconListIcon; text: string }>;
};

export function IconList({ title, items }: Props) {
  return (
    <div>
      <h3 className="mb-3 border-b border-slate-200 pb-2 text-sm font-bold tracking-wide text-slate-900 uppercase">
        {title}
      </h3>
      <ul className="space-y-2 text-xs text-slate-600">
        {items.map((item, i) => {
          const Icon = ICON_MAP[item.icon];
          return (
            <li key={i} className="flex items-start gap-2">
              <Icon size={14} className="text-brand-600 mt-0.5 shrink-0" />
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
                  {item.text}
                </ReactMarkdown>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
