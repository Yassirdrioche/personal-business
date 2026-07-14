import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/utils";
import DashboardCharts from "@/components/dashboard/DashboardCharts";
import StatCard from "@/components/ui/StatCard";
import PageWrapper from "@/components/ui/PageWrapper";
import {
  DollarSign, TrendingUp, Receipt, Package,
  AlertTriangle, ArrowRight, Plus, FileText,
} from "lucide-react";
import Link from "next/link";
import QuickActionLink from "@/components/dashboard/QuickActionLink";

async function getDashboardData() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

  const [
    invoiceAgg, expenseAgg, productCount,
    recentInvoices, recentExpenses, lowStockProducts,
    monthlyRev, lastMonthRev, monthlyExp, lastMonthExp,
  ] = await Promise.all([
    prisma.invoice.aggregate({ _sum: { paidAmount: true } }),
    prisma.expense.aggregate({ _sum: { amount: true } }),
    prisma.product.count(),
    prisma.invoice.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.expense.findMany({ orderBy: { createdAt: "desc" }, take: 4 }),
    prisma.product.findMany({ where: { stock: { lt: 10 } }, orderBy: { stock: "asc" }, take: 4 }),
    prisma.invoice.aggregate({ where: { createdAt: { gte: startOfMonth } }, _sum: { paidAmount: true } }),
    prisma.invoice.aggregate({ where: { createdAt: { gte: startOfLastMonth, lte: endOfLastMonth } }, _sum: { paidAmount: true } }),
    prisma.expense.aggregate({ where: { createdAt: { gte: startOfMonth } }, _sum: { amount: true } }),
    prisma.expense.aggregate({ where: { createdAt: { gte: startOfLastMonth, lte: endOfLastMonth } }, _sum: { amount: true } }),
  ]);

  const totalRevenue = invoiceAgg._sum.paidAmount ?? 0;
  const totalExpenses = expenseAgg._sum.amount ?? 0;
  const profit = totalRevenue - totalExpenses;

  const monthRev = monthlyRev._sum.paidAmount ?? 0;
  const lastRev = lastMonthRev._sum.paidAmount ?? 0;
  const monthExp = monthlyExp._sum.amount ?? 0;
  const lastExp = lastMonthExp._sum.amount ?? 0;

  const revChange = lastRev ? ((monthRev - lastRev) / lastRev) * 100 : 0;
  const expChange = lastExp ? ((monthExp - lastExp) / lastExp) * 100 : 0;

  const chartData = await Promise.all(
    Array.from({ length: 6 }).map(async (_, i) => {
      const d = new Date();
      d.setMonth(d.getMonth() - (5 - i));
      const start = new Date(d.getFullYear(), d.getMonth(), 1);
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 0);
      const [rev, exp] = await Promise.all([
        prisma.invoice.aggregate({ where: { createdAt: { gte: start, lte: end } }, _sum: { paidAmount: true } }),
        prisma.expense.aggregate({ where: { createdAt: { gte: start, lte: end } }, _sum: { amount: true } }),
      ]);
      return {
        month: start.toLocaleString("default", { month: "short" }),
        revenue: rev._sum.paidAmount ?? 0,
        expenses: exp._sum.amount ?? 0,
      };
    })
  );

  return { totalRevenue, totalExpenses, profit, productCount, recentInvoices, recentExpenses, lowStockProducts, revChange, expChange, chartData };
}

export default async function DashboardPage() {
  const d = await getDashboardData();

  return (
    <PageWrapper>
      <div style={{ display: "flex", flexDirection: "column", gap: 24, maxWidth: 1400 }}>

        {/* KPI Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
          <StatCard index={0} label="Revenu Total" value={formatCurrency(d.totalRevenue)} change={d.revChange}
            icon={<DollarSign size={19} />} accentClass="accent-blue" />
          <StatCard index={1} label="Bénéfice Net" value={formatCurrency(d.profit)}
            icon={<TrendingUp size={19} />} accentClass="accent-green" />
          <StatCard index={2} label="Dépenses Totales" value={formatCurrency(d.totalExpenses)} change={d.expChange}
            icon={<Receipt size={19} />} accentClass="accent-red" />
          <StatCard index={3} label="Produits" value={d.productCount}
            icon={<Package size={19} />} accentClass="accent-purple" />
        </div>

        {/* Chart + Quick Actions */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: 20 }}>
          {/* Chart */}
          <div className="card" style={{ padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <div>
                <h2 style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}>Aperçu des Revenus</h2>
                <p style={{ fontSize: 12.5, color: "var(--text-muted)", marginTop: 2 }}>6 derniers mois</p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 12.5 }}>
                {[["var(--blue)", "Revenus"], ["var(--red)", "Dépenses"]].map(([color, label]) => (
                  <span key={label} style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--text-secondary)" }}>
                    <span style={{ width: 10, height: 3, borderRadius: 2, background: color, display: "inline-block" }} />
                    {label}
                  </span>
                ))}
              </div>
            </div>
            <DashboardCharts data={d.chartData} />
          </div>

          {/* Quick Actions */}
          <div className="card" style={{ padding: 24 }}>
            <h2 style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)", marginBottom: 16 }}>Actions Rapides</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { href: "/invoices", label: "Nouvelle Facture", icon: <FileText size={15} />, color: "var(--blue)" },
                { href: "/products", label: "Ajouter un Produit", icon: <Package size={15} />, color: "#8B5CF6" },
                { href: "/expenses", label: "Ajouter une Dépense", icon: <Receipt size={15} />, color: "#EF4444" },
                { href: "/reports", label: "Voir les Rapports", icon: <TrendingUp size={15} />, color: "#22C55E" },
              ].map(({ href, label, icon, color }) => (
                <QuickActionLink key={href} href={href} label={label} icon={icon} color={color} />
              ))}
            </div>
          </div>
        </div>

        {/* Bottom row */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20 }}>
          {/* Recent Invoices */}
          <div className="card" style={{ padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <h2 style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}>Factures Récentes</h2>
              <Link href="/invoices" style={{ fontSize: 12.5, color: "var(--blue)", textDecoration: "none", fontWeight: 500 }}>Voir tout →</Link>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {d.recentInvoices.length === 0 ? (
                <p style={{ color: "var(--text-muted)", fontSize: 13.5, textAlign: "center", padding: "20px 0" }}>Aucune facture</p>
              ) : d.recentInvoices.map(inv => (
                <div key={inv.id} style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "10px 12px", borderRadius: 9,
                  background: "var(--bg-subtle)", border: "1px solid var(--border)",
                }}>
                  <div>
                    <p style={{ fontSize: 13.5, fontWeight: 600, color: "var(--text-primary)" }}>{inv.customerName}</p>
                    <p style={{ fontSize: 12, color: "var(--text-muted)" }}>{inv.invoiceNumber}</p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ fontSize: 13.5, fontWeight: 700, color: "var(--text-primary)" }}>{formatCurrency(inv.totalAmount)}</p>
                    <span className={`badge badge-${inv.status}`}>{inv.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Expenses */}
          <div className="card" style={{ padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <h2 style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}>Dernières Dépenses</h2>
              <Link href="/expenses" style={{ fontSize: 12.5, color: "var(--blue)", textDecoration: "none", fontWeight: 500 }}>Voir tout →</Link>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {d.recentExpenses.length === 0 ? (
                <p style={{ color: "var(--text-muted)", fontSize: 13.5, textAlign: "center", padding: "20px 0" }}>Aucune dépense</p>
              ) : d.recentExpenses.map(exp => (
                <div key={exp.id} style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "10px 12px", borderRadius: 9,
                  background: "var(--bg-subtle)", border: "1px solid var(--border)",
                }}>
                  <div>
                    <p style={{ fontSize: 13.5, fontWeight: 600, color: "var(--text-primary)" }}>{exp.title}</p>
                    <span className="badge badge-neutral" style={{ marginTop: 2 }}>{exp.category}</span>
                  </div>
                  <p style={{ fontSize: 13.5, fontWeight: 700, color: "#DC2626" }}>-{formatCurrency(exp.amount)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Low Stock */}
          <div className="card" style={{ padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <h2 style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}>Stock Faible</h2>
                {d.lowStockProducts.length > 0 && (
                  <span style={{
                    fontSize: 11, fontWeight: 600, padding: "2px 7px", borderRadius: 5,
                    background: "var(--amber-light)", color: "#D97706", border: "1px solid var(--amber-subtle)",
                  }}>{d.lowStockProducts.length}</span>
                )}
              </div>
              <Link href="/products" style={{ fontSize: 12.5, color: "var(--blue)", textDecoration: "none", fontWeight: 500 }}>Gérer →</Link>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {d.lowStockProducts.length === 0 ? (
                <p style={{ color: "var(--text-muted)", fontSize: 13.5, textAlign: "center", padding: "20px 0" }}>Tous les produits en stock ✓</p>
              ) : d.lowStockProducts.map(p => (
                <div key={p.id} style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "10px 12px", borderRadius: 9,
                  background: p.stock === 0 ? "var(--red-light)" : "var(--amber-light)",
                  border: `1px solid ${p.stock === 0 ? "var(--red-subtle)" : "var(--amber-subtle)"}`,
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <AlertTriangle size={14} style={{ color: p.stock === 0 ? "#DC2626" : "#D97706", flexShrink: 0 }} />
                    <p style={{ fontSize: 13.5, fontWeight: 600, color: "var(--text-primary)" }}>{p.name}</p>
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: p.stock === 0 ? "#DC2626" : "#D97706" }}>
                    {p.stock} restants
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
