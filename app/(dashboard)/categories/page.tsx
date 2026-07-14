import { prisma } from "@/lib/prisma";
import CategoriesClient from "@/components/categories/CategoriesClient";

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" }
  });

  return <CategoriesClient initialCategories={categories} />;
}
