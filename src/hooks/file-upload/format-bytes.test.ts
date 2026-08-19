import { describe, expect, it } from 'vitest';

import { formatBytes } from '@/hooks/file-upload/format-bytes';

describe('formatBytes', () => {
  it('formats zero and megabytes', () => {
    expect(formatBytes(0)).toBe('0 Bytes');
    expect(formatBytes(2 * 1024 * 1024)).toBe('2 MB');
  });
});
