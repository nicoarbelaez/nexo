import type { ComponentType, ReactNode } from 'react';
import * as customIcons from '@/modules/pdf/components/primitives/icons';
import * as si from 'simple-icons';

type IconProps = { size?: number; className?: string };

const CUSTOM_MAP: Record<string, ComponentType<IconProps>> = {
  'alert-circle': customIcons.AlertCircle,
  bot: customIcons.Bot,
  calendar: customIcons.Calendar,
  check: customIcons.Check,
  'chevron-right': customIcons.ChevronRight,
  'corner-down-right': customIcons.CornerDownRight,
  globe: customIcons.Globe,
  info: customIcons.Info,
  mail: customIcons.Mail,
  'map-pin': customIcons.MapPin,
  package: customIcons.Package,
  'panel-top': customIcons.PanelTop,
  phone: customIcons.Phone,
  'refresh-cw': customIcons.RefreshCw,
  'scan-search': customIcons.ScanSearch,
  shield: customIcons.Shield,
  store: customIcons.Store,
  tool: customIcons.Wrench,
  user: customIcons.User,
  wallet: customIcons.Wallet,
};

function slugToSimpleKey(slug: string): string {
  const name = slug
    .split('-')
    .map((part, i) => (i === 0 ? part : part[0].toUpperCase() + part.slice(1)))
    .join('');
  return 'si' + name[0].toUpperCase() + name.slice(1);
}

type SimpleIcon = { path: string; title: string };

export function resolveIcon(slug: string, props: IconProps = {}): ReactNode {
  const Custom = CUSTOM_MAP[slug];
  if (Custom) return <Custom {...props} />;

  const key = slugToSimpleKey(slug);
  const icon = (si as Record<string, SimpleIcon | undefined>)[key];
  if (!icon) return null;

  const { size = 24, className } = props;
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d={icon.path} />
    </svg>
  );
}
