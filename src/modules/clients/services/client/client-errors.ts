export class ClientConflictError extends Error {
  constructor(message = 'Ya existe un cliente con esa identificación') {
    super(message);
    this.name = 'ClientConflictError';
  }
}

export class ClientNotFoundError extends Error {
  constructor(message = 'Cliente no encontrado') {
    super(message);
    this.name = 'ClientNotFoundError';
  }
}

export class ClientValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ClientValidationError';
  }
}
