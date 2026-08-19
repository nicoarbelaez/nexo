export class PaymentNotFoundError extends Error {
  constructor(message = 'Pago no encontrado') {
    super(message);
    this.name = 'PaymentNotFoundError';
  }
}

export class PaymentValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PaymentValidationError';
  }
}

export class PaymentDocumentNotFoundError extends Error {
  constructor(message = 'Documento no encontrado') {
    super(message);
    this.name = 'PaymentDocumentNotFoundError';
  }
}

/** App-level primary guard, ahead of the deferred DB constraint trigger (design D11). */
export class PaymentOverAllocatedError extends Error {
  constructor(message = 'La asignación supera el monto del pago') {
    super(message);
    this.name = 'PaymentOverAllocatedError';
  }
}

/** App-level primary guard, ahead of the deferred DB constraint trigger (design D11). */
export class DocumentOverAllocatedError extends Error {
  constructor(message = 'La asignación supera el saldo pendiente del documento') {
    super(message);
    this.name = 'DocumentOverAllocatedError';
  }
}
