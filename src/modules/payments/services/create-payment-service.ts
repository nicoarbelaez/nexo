import { PaymentRepository } from '@/modules/payments/repositories/payment/payment-repository';
import { PaymentService } from '@/modules/payments/services/payment/payment-service';

export function createPaymentService(): PaymentService {
  return new PaymentService(new PaymentRepository());
}
