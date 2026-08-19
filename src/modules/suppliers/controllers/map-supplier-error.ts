import {
  SupplierConflictError,
  SupplierNotFoundError,
  SupplierValidationError,
} from '@/modules/suppliers/services/supplier/supplier-service';
import { createErrorMapper } from '@/shared/controllers/create-error-mapper';

export const mapSupplierError = createErrorMapper(
  [
    [SupplierNotFoundError, 404],
    [SupplierConflictError, 409],
    [SupplierValidationError, 400],
  ],
  'suppliers',
);
