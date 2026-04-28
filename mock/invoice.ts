import type { InvoiceData } from "@/pdf/schemas/invoice";

export const mockInvoice: InvoiceData = {
  client: "DANYS TORTAS",
  items: [
    { name: "Desarrollo", price: 3000000 },
    { name: "IA", price: 115000 },
  ],
  total: 3115000,
};
