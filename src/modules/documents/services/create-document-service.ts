import { ClientRepository } from '@/modules/clients/repositories/client/client-repository';
import { DocumentRepository } from '@/modules/documents/repositories/document/document-repository';
import { DocumentService } from '@/modules/documents/services/document/document-service';

export function createDocumentService(): DocumentService {
  return new DocumentService(new DocumentRepository(), new ClientRepository());
}
