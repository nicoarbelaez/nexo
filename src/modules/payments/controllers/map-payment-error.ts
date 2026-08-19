import {
  DocumentOverAllocatedError,
  PaymentDocumentNotFoundError,
  PaymentNotFoundError,
  PaymentOverAllocatedError,
  PaymentValidationError,
} from '@/modules/payments/services/payment/payment-service';
import { createErrorMapper } from '@/shared/controllers/create-error-mapper';

export const mapPaymentError = createErrorMapper(
  [
    [PaymentNotFoundError, 404],
    [PaymentDocumentNotFoundError, 404],
    [PaymentOverAllocatedError, 422],
    [DocumentOverAllocatedError, 422],
    [PaymentValidationError, 400],
  ],
  'payments',
);
