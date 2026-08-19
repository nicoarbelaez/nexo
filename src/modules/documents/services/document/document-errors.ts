export class DocumentNotFoundError extends Error {
  constructor(message = 'Documento no encontrado') {
    super(message);
    this.name = 'DocumentNotFoundError';
  }
}

export class DocumentValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DocumentValidationError';
  }
}

export class DocumentConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DocumentConflictError';
  }
}

export class MissingNumberingSequenceError extends Error {
  constructor(issuerId: string, documentType: string) {
    super(
      `No existe numbering_sequence para el emisor ${issuerId} y tipo ${documentType}`,
    );
    this.name = 'MissingNumberingSequenceError';
  }
}
