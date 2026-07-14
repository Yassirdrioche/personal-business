import { prisma } from "@/lib/prisma";
import InvoicesClient from "@/components/invoices/InvoicesClient";

export const metadata = { title: "Invoices — BizDash" };

export default async function InvoicesPage() {
  const [invoices, products] = await Promise.all([
    prisma.invoice.findMany({ include: { items: true }, orderBy: { createdAt: "desc" } }),
    prisma.product.findMany({ orderBy: { name: "asc" } }),
  ]);
  return <InvoicesClient initialInvoices={invoices as any} products={products} />;
}
