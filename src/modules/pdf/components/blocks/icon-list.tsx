import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { resolveIcon } from '@/modules/pdf/utils/resolve-icon';

type Props = {
  title: string;
  items: Array<{ icon: string; text: string }>;
};

export function IconList({ title, items }: Props) {
  return (
    <div>
      <h3 className="mb-3 border-b border-slate-200 pb-2 text-sm font-bold tracking-wide text-slate-900 uppercase">
        {title}
      </h3>
      <ul className="space-y-2 text-xs text-slate-600">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2">
            <span className="text-brand-600 mt-0.5 shrink-0">
              {resolveIcon(item.icon, { size: 14 })}
            </span>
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
        ))}
      </ul>
    </div>
  );
}
