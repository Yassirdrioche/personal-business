import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import ProductsClient from "@/components/products/ProductsClient";

export const metadata = { title: "Products — BizDash" };

export default async function ProductsPage() {
  const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" } });
  const categories = await prisma.category.findMany({ where: { type: "product" }, orderBy: { name: "asc" } });
  
  // Transform to array of strings for the client component
  const categoryNames = categories.map(c => c.name);
  
  return <ProductsClient initialProducts={products} categories={categoryNames} />;
}
