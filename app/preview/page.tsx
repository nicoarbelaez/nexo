import { renderInvoiceHTML } from "@/pdf/render";
import { renderQuoteHTML } from "@/pdf/render";
import { mockInvoice } from "@/mock/invoice";
import { mockQuote } from "@/mock/quote";

export default async function PreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;

  const html =
    type === "quote"
      ? await renderQuoteHTML(mockQuote)
      : await renderInvoiceHTML(mockInvoice);

  return (
    <iframe
      srcDoc={html}
      style={{ width: "100%", height: "100vh", border: "none" }}
    />
  );
}
