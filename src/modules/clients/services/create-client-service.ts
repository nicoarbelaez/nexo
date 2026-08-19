import { ClientRepository } from '@/modules/clients/repositories/client/client-repository';
import { ClientService } from '@/modules/clients/services/client/client-service';
import { createFileStorage } from '@/shared/storage/create-file-storage';

export function createClientService(): ClientService {
  return new ClientService(new ClientRepository(), createFileStorage());
}
