import { NextResponse } from "next/server";
import { renderInvoiceHTML } from "@/pdf/render";
import { generatePDF } from "@/pdf/generate";
import { InvoiceSchema } from "@/pdf/schemas/invoice";

export async function POST(req: Request) {
  const body = await req.json();

  const result = InvoiceSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.issues }, { status: 400 });
  }

  const html = renderInvoiceHTML(result.data);
  const pdf = await generatePDF(html);

  return new Response(pdf.buffer as ArrayBuffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": "inline; filename=invoice.pdf",
    },
  });
}
