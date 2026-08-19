import { createPdfResponse } from '@/modules/pdf/controllers/create-pdf-response';

export async function POST(req: Request) {
  return createPdfResponse(req);
}
