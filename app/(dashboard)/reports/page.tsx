import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import ReportsClient from "@/components/reports/ReportsClient";

export const metadata = { title: "Reports — BizDash" };

async function getReportData() {
  const now = new Date();

  const months = await Promise.all(
    Array.from({ length: 6 }).map(async (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
      const start = new Date(d.getFullYear(), d.getMonth(), 1);
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 0);

      const [rev, exp] = await Promise.all([
        prisma.invoice.aggregate({ where: { createdAt: { gte: start, lte: end } }, _sum: { paidAmount: true, totalAmount: true } }),
        prisma.expense.aggregate({ where: { createdAt: { gte: start, lte: end } }, _sum: { amount: true } }),
      ]);

      return {
        month: d.toLocaleString("default", { month: "short", year: "2-digit" }),
        revenue: rev._sum.paidAmount ?? 0,
        totalBilled: rev._sum.totalAmount ?? 0,
        expenses: exp._sum.amount ?? 0,
        profit: (rev._sum.paidAmount ?? 0) - (exp._sum.amount ?? 0),
      };
    })
  );

  const [topProducts, expenseByCategory, overallStats] = await Promise.all([
    prisma.invoiceItem.groupBy({
      by: ["name"],
      _sum: { subtotal: true, quantity: true },
      orderBy: { _sum: { subtotal: "desc" } },
      take: 5,
    }),
    prisma.expense.groupBy({
      by: ["category"],
      _sum: { amount: true },
      orderBy: { _sum: { amount: "desc" } },
    }),
    Promise.all([
      prisma.invoice.aggregate({ _sum: { paidAmount: true, totalAmount: true }, _count: true }),
      prisma.expense.aggregate({ _sum: { amount: true }, _count: true }),
      prisma.product.count(),
    ]),
  ]);

  const [invStats, expStats, productCount] = overallStats;

  return {
    months,
    topProducts: topProducts.map(p => ({ name: p.name, revenue: p._sum.subtotal ?? 0, quantity: p._sum.quantity ?? 0 })),
    expenseByCategory: expenseByCategory.map(e => ({ category: e.category, amount: e._sum.amount ?? 0 })),
    summary: {
      totalRevenue: invStats._sum.paidAmount ?? 0,
      totalBilled: invStats._sum.totalAmount ?? 0,
      totalExpenses: expStats._sum.amount ?? 0,
      netProfit: (invStats._sum.paidAmount ?? 0) - (expStats._sum.amount ?? 0),
      invoiceCount: invStats._count,
      expenseCount: expStats._count,
      productCount,
    },
  };
}

export default async function ReportsPage() {
  const data = await getReportData();
  return <ReportsClient data={data} />;
}
