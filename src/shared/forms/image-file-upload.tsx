'use client';

import { ImageIcon, XIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { FieldDescription } from '@/components/ui/field';
import { formatBytes, useFileUpload, type FileWithPreview } from '@/hooks/file-upload';
import { cn } from '@/lib/utils';
import { FormField } from '@/shared/forms/field/form-field';
import { FILE_KIND_CONSTRAINTS } from '@/shared/storage/file/file-kinds';

const IMAGE_CONSTRAINTS = FILE_KIND_CONSTRAINTS.image;

export type ImageFileUploadProps = {
  id?: string;
  label: string;
  required?: boolean;
  description?: string;
  maxSize?: number;
  accept?: string;
  defaultPreviewUrl?: string | null;
  onFileChange: (file: File | null) => void;
  className?: string;
  disabled?: boolean;
};

function toFile(entry: FileWithPreview | undefined): File | null {
  if (!entry) return null;
  return entry.file instanceof File ? entry.file : null;
}

/**
 * Reusable single-image upload (ReUI c-file-upload-2 pattern).
 * Compose with FormField; uses shared image constraints by default.
 */
export function ImageFileUpload({
  id = 'image-file-upload',
  label,
  required = false,
  description,
  maxSize = IMAGE_CONSTRAINTS.maxBytes,
  accept = IMAGE_CONSTRAINTS.mimeTypes.join(','),
  defaultPreviewUrl,
  onFileChange,
  className,
  disabled = false,
}: ImageFileUploadProps) {
  const [
    { files, isDragging, errors },
    {
      removeFile,
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      handleDrop,
      openFileDialog,
      getInputProps,
    },
  ] = useFileUpload({
    maxFiles: 1,
    maxSize,
    accept,
    multiple: false,
    onFilesChange: (next) => {
      onFileChange(toFile(next[0]));
    },
  });

  const currentFile = files[0];
  const previewUrl = currentFile?.preview || defaultPreviewUrl || undefined;

  return (
    <FormField
      htmlFor={id}
      label={label}
      required={required}
      errors={errors}
      className={cn('gap-3', className)}
    >
      <div className="flex items-center gap-4">
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-label={label}
          aria-disabled={disabled || undefined}
          className={cn(
            'group/avatar relative size-20 shrink-0 cursor-pointer overflow-hidden rounded-full border border-dashed transition-colors',
            'focus-visible:ring-ring/50 focus-visible:ring-3 focus-visible:outline-none',
            isDragging
              ? 'border-primary bg-primary/5'
              : 'border-muted-foreground/25 hover:border-muted-foreground/40',
            previewUrl && 'border-solid',
            disabled && 'pointer-events-none opacity-50',
          )}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => {
            if (!disabled) openFileDialog();
          }}
          onKeyDown={(event) => {
            if (disabled) return;
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              openFileDialog();
            }
          }}
        >
          <input
            {...getInputProps({
              id,
              disabled,
              'aria-label': label,
              'aria-required': required || undefined,
            })}
            className="sr-only"
          />

          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- local object URL / storage preview
            <img src={previewUrl} alt="" className="size-full object-cover" />
          ) : (
            <div className="bg-muted flex size-full items-center justify-center">
              <ImageIcon aria-hidden className="text-muted-foreground size-6" />
            </div>
          )}

          {currentFile ? (
            <Button
              type="button"
              size="icon"
              variant="outline"
              disabled={disabled}
              onClick={(event) => {
                event.stopPropagation();
                removeFile(currentFile.id);
              }}
              className="absolute inset-e-0.5 top-0.5 z-10 size-7 min-h-7 min-w-7 rounded-full"
              aria-label="Quitar imagen"
            >
              <XIcon className="size-3.5" />
            </Button>
          ) : null}
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-sm font-medium">
            {currentFile ? 'Imagen seleccionada' : 'Subir imagen'}
          </p>
          {description ? (
            <FieldDescription>{description}</FieldDescription>
          ) : (
            <FieldDescription>
              JPEG, PNG o WebP hasta {formatBytes(maxSize)}. Arrastra o haz clic.
            </FieldDescription>
          )}
        </div>
      </div>
    </FormField>
  );
}
