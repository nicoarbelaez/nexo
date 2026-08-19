import type { FileKind } from '@/shared/storage/file/file-storage-port';

export type FileKindConstraints = {
  kind: FileKind;
  maxBytes: number;
  mimeTypes: readonly string[];
  extensions: readonly string[];
};

export const FILE_KIND_CONSTRAINTS: Record<FileKind, FileKindConstraints> = {
  image: {
    kind: 'image',
    maxBytes: 2 * 1024 * 1024,
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'] as const,
    extensions: ['jpg', 'jpeg', 'png', 'webp'] as const,
  },
};

export function assertFileKindAllowed(input: {
  kind: FileKind;
  contentType: string;
  size: number;
}): { ok: true } | { ok: false; error: string } {
  const rules = FILE_KIND_CONSTRAINTS[input.kind];
  if (!rules.mimeTypes.includes(input.contentType)) {
    return { ok: false, error: `Tipo no permitido: ${input.contentType}` };
  }
  if (input.size <= 0 || input.size > rules.maxBytes) {
    return {
      ok: false,
      error: `Tamaño inválido (máx ${rules.maxBytes} bytes)`,
    };
  }
  return { ok: true };
}

export function extensionForMime(contentType: string): string | null {
  switch (contentType) {
    case 'image/jpeg':
      return 'jpg';
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    default:
      return null;
  }
}
