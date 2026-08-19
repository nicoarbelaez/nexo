import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

export type UserAvatarUser = {
  name: string;
  image?: string | null;
};

export function getUserInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

type UserAvatarProps = {
  user: UserAvatarUser;
  size?: 'default' | 'sm' | 'lg';
  className?: string;
};

/** Canonical shadcn Avatar for app users — circular, muted fallback. */
export function UserAvatar({
  user,
  size = 'default',
  className,
}: UserAvatarProps) {
  return (
    <Avatar size={size} className={cn(className)}>
      {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
      <AvatarFallback>{getUserInitials(user.name) || '?'}</AvatarFallback>
    </Avatar>
  );
}
