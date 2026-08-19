export class IssuerNotFoundError extends Error {
  constructor(id: string) {
    super(`Emisor "${id}" no encontrado`);
    this.name = 'IssuerNotFoundError';
  }
}

export class IssuerConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'IssuerConflictError';
  }
}
