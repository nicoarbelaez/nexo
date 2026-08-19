import {
  ClientConflictError,
  ClientNotFoundError,
  ClientValidationError,
} from '@/modules/clients/services/client/client-service';
import { createErrorMapper } from '@/shared/controllers/create-error-mapper';

export const mapClientError = createErrorMapper(
  [
    [ClientNotFoundError, 404],
    [ClientConflictError, 409],
    [ClientValidationError, 400],
  ],
  'clients',
);
