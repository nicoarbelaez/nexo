export type FileKind = 'image';

export type StoredObject = {
  key: string;
  contentType: string;
  size: number;
};

export type PutObjectInput = {
  key: string;
  body: Uint8Array | Buffer;
  contentType: string;
};

/** Port: swap Local ↔ S3/R2 without changing callers. */
export interface FileStoragePort {
  put(input: PutObjectInput): Promise<StoredObject>;
  get(key: string): Promise<Uint8Array | null>;
  replace(input: PutObjectInput): Promise<StoredObject>;
  remove(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;
  getUrl(key: string): string;
}
