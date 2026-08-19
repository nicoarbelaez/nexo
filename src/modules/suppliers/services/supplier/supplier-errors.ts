export class SupplierConflictError extends Error {
  constructor(message = 'Ya existe un proveedor con esa identificación') {
    super(message);
    this.name = 'SupplierConflictError';
  }
}

export class SupplierNotFoundError extends Error {
  constructor(message = 'Proveedor no encontrado') {
    super(message);
    this.name = 'SupplierNotFoundError';
  }
}

export class SupplierValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SupplierValidationError';
  }
}
