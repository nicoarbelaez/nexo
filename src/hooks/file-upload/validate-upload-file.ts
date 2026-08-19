import { formatBytes } from '@/hooks/file-upload/format-bytes';

/** Returns a Spanish error or null when the file is allowed. */
export function validateUploadFile(
  file: Pick<File, 'name' | 'size' | 'type'>,
  accept: string,
  maxSize: number,
): string | null {
  if (file.size > maxSize) {
    return `«${file.name}» supera el máximo de ${formatBytes(maxSize)}.`;
  }

  if (accept === '*') return null;

  const acceptedTypes = accept.split(',').map((type) => type.trim());
  const fileType = file.type || '';
  const fileExtension = `.${file.name.split('.').pop() ?? ''}`;

  const isAccepted = acceptedTypes.some((type) => {
    if (type.startsWith('.')) {
      return fileExtension.toLowerCase() === type.toLowerCase();
    }
    if (type.endsWith('/*')) {
      const baseType = type.split('/')[0];
      return fileType.startsWith(`${baseType}/`);
    }
    return fileType === type;
  });

  if (!isAccepted) {
    return `«${file.name}» no es un tipo de archivo permitido.`;
  }

  return null;
}
