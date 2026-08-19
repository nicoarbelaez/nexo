import {
  IssuerConflictError,
  IssuerNotFoundError,
} from '@/modules/issuers/services/issuer/issuer-errors';
import { createErrorMapper } from '@/shared/controllers/create-error-mapper';

export const mapIssuerError = createErrorMapper(
  [
    [IssuerNotFoundError, 404],
    [IssuerConflictError, 409],
  ],
  'issuers',
);
