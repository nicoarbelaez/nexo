import { createDocumentService } from '@/modules/documents/services/create-document-service';
import { QuoteService } from '@/modules/quotes/services/quote-service';

export function createQuoteService(): QuoteService {
  return new QuoteService(createDocumentService());
}
