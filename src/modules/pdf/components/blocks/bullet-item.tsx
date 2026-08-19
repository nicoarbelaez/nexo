import React from 'react';

export function BulletItem({ children }: { children: React.ReactNode }) {
  return <p>• {children}</p>;
}
