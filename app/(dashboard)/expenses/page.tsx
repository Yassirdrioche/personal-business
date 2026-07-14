import { prisma } from "@/lib/prisma";
import ExpensesClient from "@/components/expenses/ExpensesClient";

export const metadata = { title: "Expenses — BizDash" };

export default async function ExpensesPage() {
  const [expenses, products, categories] = await Promise.all([
    prisma.expense.findMany({ include: { product: true }, orderBy: { date: "desc" } }),
    prisma.product.findMany({ orderBy: { name: "asc" } }),
    prisma.category.findMany({ where: { type: "expense" }, orderBy: { name: "asc" } })
  ]);
  
  const categoryNames = categories.map(c => c.name);
  
  return <ExpensesClient initialExpenses={expenses as any} products={products} categories={categoryNames} />;
}
