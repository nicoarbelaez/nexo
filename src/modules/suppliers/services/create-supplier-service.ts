import { SupplierRepository } from '@/modules/suppliers/repositories/supplier/supplier-repository';
import { SupplierService } from '@/modules/suppliers/services/supplier/supplier-service';

export function createSupplierService(): SupplierService {
  return new SupplierService(new SupplierRepository());
}
