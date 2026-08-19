import {
  DocumentConflictError,
  DocumentNotFoundError,
  DocumentValidationError,
} from '@/modules/documents/services/document/document-service';
import { createErrorMapper } from '@/shared/controllers/create-error-mapper';

export const mapQuoteError = createErrorMapper(
  [
    [DocumentNotFoundError, 404],
    [DocumentConflictError, 409],
    [DocumentValidationError, 400],
  ],
  'quotes',
);
