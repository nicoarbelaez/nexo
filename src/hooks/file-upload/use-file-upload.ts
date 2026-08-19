'use client';

import {
  useCallback,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type InputHTMLAttributes,
} from 'react';

import type {
  FileMetadata,
  FileUploadActions,
  FileUploadOptions,
  FileUploadState,
  FileWithPreview,
} from '@/hooks/file-upload/types';
import { validateUploadFile } from '@/hooks/file-upload/validate-upload-file';

function createPreview(file: File | FileMetadata): string | undefined {
  if (file instanceof File) return URL.createObjectURL(file);
  return file.url;
}

function generateUniqueId(file: File | FileMetadata): string {
  if (file instanceof File) {
    return `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }
  return file.id;
}

function revokePreview(file: FileWithPreview) {
  if (
    file.preview &&
    file.file instanceof File &&
    file.file.type.startsWith('image/')
  ) {
    URL.revokeObjectURL(file.preview);
  }
}

export function useFileUpload(
  options: FileUploadOptions = {},
): [FileUploadState, FileUploadActions] {
  const {
    maxFiles = Number.POSITIVE_INFINITY,
    maxSize = Number.POSITIVE_INFINITY,
    accept = '*',
    multiple = false,
    initialFiles = [],
    onFilesChange,
    onFilesAdded,
    onError,
  } = options;

  const [state, setState] = useState<FileUploadState>({
    files: initialFiles.map((file) => ({
      file,
      id: file.id,
      preview: file.url,
    })),
    isDragging: false,
    errors: [],
  });

  const inputRef = useRef<HTMLInputElement>(null);

  const clearFiles = useCallback(() => {
    setState((prev) => {
      for (const file of prev.files) revokePreview(file);
      if (inputRef.current) inputRef.current.value = '';
      const next = { ...prev, files: [], errors: [] };
      onFilesChange?.(next.files);
      return next;
    });
  }, [onFilesChange]);

  const addFiles = useCallback(
    (newFiles: FileList | File[]) => {
      if (!newFiles || newFiles.length === 0) return;

      const newFilesArray = Array.from(newFiles);

      setState((prev) => {
        if (!multiple) {
          for (const file of prev.files) revokePreview(file);
        }

        if (
          multiple &&
          maxFiles !== Number.POSITIVE_INFINITY &&
          prev.files.length + newFilesArray.length > maxFiles
        ) {
          const message = `Solo puedes subir un máximo de ${maxFiles} archivos.`;
          onError?.([message]);
          return { ...prev, errors: [message] };
        }

        const validFiles: FileWithPreview[] = [];
        const nextErrors: string[] = [];

        for (const file of newFilesArray) {
          if (multiple) {
            const isDuplicate = prev.files.some(
              (existing) =>
                existing.file.name === file.name &&
                existing.file.size === file.size,
            );
            if (isDuplicate) continue;
          }

          const error = validateUploadFile(file, accept, maxSize);
          if (error) {
            nextErrors.push(error);
            continue;
          }

          validFiles.push({
            file,
            id: generateUniqueId(file),
            preview: createPreview(file),
          });
        }

        if (validFiles.length > 0) {
          onFilesAdded?.(validFiles);
          const nextFiles = multiple
            ? [...prev.files, ...validFiles]
            : validFiles;
          onFilesChange?.(nextFiles);
          if (inputRef.current) inputRef.current.value = '';
          return { ...prev, files: nextFiles, errors: nextErrors };
        }

        if (nextErrors.length > 0) {
          onError?.(nextErrors);
          if (inputRef.current) inputRef.current.value = '';
          return {
            ...prev,
            files: multiple ? prev.files : [],
            errors: nextErrors,
          };
        }

        if (inputRef.current) inputRef.current.value = '';
        return prev;
      });
    },
    [
      accept,
      maxFiles,
      maxSize,
      multiple,
      onError,
      onFilesAdded,
      onFilesChange,
    ],
  );

  const removeFile = useCallback(
    (id: string) => {
      setState((prev) => {
        const fileToRemove = prev.files.find((file) => file.id === id);
        if (fileToRemove) revokePreview(fileToRemove);
        const nextFiles = prev.files.filter((file) => file.id !== id);
        onFilesChange?.(nextFiles);
        return { ...prev, files: nextFiles, errors: [] };
      });
    },
    [onFilesChange],
  );

  const clearErrors = useCallback(() => {
    setState((prev) => ({ ...prev, errors: [] }));
  }, []);

  const handleDragEnter = useCallback((event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setState((prev) => ({ ...prev, isDragging: true }));
  }, []);

  const handleDragLeave = useCallback((event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.currentTarget.contains(event.relatedTarget as Node)) return;
    setState((prev) => ({ ...prev, isDragging: false }));
  }, []);

  const handleDragOver = useCallback((event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (event: DragEvent<HTMLElement>) => {
      event.preventDefault();
      event.stopPropagation();
      setState((prev) => ({ ...prev, isDragging: false }));
      if (inputRef.current?.disabled) return;
      if (!event.dataTransfer.files?.length) return;
      if (!multiple) {
        const file = event.dataTransfer.files[0];
        if (file) addFiles([file]);
        return;
      }
      addFiles(event.dataTransfer.files);
    },
    [addFiles, multiple],
  );

  const handleFileChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      if (event.target.files?.length) addFiles(event.target.files);
    },
    [addFiles],
  );

  const openFileDialog = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const getInputProps = useCallback(
    (props: InputHTMLAttributes<HTMLInputElement> = {}) => ({
      ...props,
      type: 'file' as const,
      onChange: handleFileChange,
      accept: props.accept || accept,
      multiple: props.multiple ?? multiple,
      ref: inputRef,
    }),
    [accept, handleFileChange, multiple],
  );

  return [
    state,
    {
      addFiles,
      removeFile,
      clearFiles,
      clearErrors,
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      handleDrop,
      handleFileChange,
      openFileDialog,
      getInputProps,
    },
  ];
}
