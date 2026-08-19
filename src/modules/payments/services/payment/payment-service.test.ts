import { describe, expect, it, vi } from 'vitest';

import type { ActorTx } from '@/lib/prisma/actor/with-actor';
import type { PaymentRepository } from '@/modules/payments/repositories/payment/payment-repository';
import {
  PaymentNotFoundError,
  PaymentService,
} from '@/modules/payments/services/payment/payment-service';

vi.mock('@/lib/prisma/actor/with-actor', () => ({
  withActor: vi.fn((fn: (tx: unknown) => unknown) => fn({} as ActorTx)),
}));

describe('PaymentService', () => {
  it('returns not found for a missing payment', async () => {
    const repo = {
      findAliveById: vi.fn().mockResolvedValue(null),
    } as unknown as PaymentRepository;
    const service = new PaymentService(repo);

    await expect(service.get('user_1', 'missing')).rejects.toBeInstanceOf(
      PaymentNotFoundError,
    );
  });
});
