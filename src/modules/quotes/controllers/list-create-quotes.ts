import { mapQuoteError } from '@/modules/quotes/controllers/map-quote-error';
import {
  CreateQuoteSchema,
  ListQuotesQuerySchema,
} from '@/modules/quotes/schemas/quote';
import { createQuoteService } from '@/modules/quotes/services/create-quote-service';
import { createListCreateController } from '@/shared/controllers/list-create-controller';

const { list: listQuotes, create: createQuote } = createListCreateController({
  listQuerySchema: ListQuotesQuerySchema,
  createInputSchema: CreateQuoteSchema,
  service: createQuoteService,
  mapError: mapQuoteError,
  createResponseKey: 'quote',
});

export { listQuotes, createQuote };
