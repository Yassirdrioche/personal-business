"use client";

import { formatCurrency } from "@/lib/utils";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  BarChart, Bar, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line,
} from "recharts";
import { DollarSign, TrendingUp, Receipt, FileText, Package, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { motion } from "framer-motion";
import PageWrapper from "@/components/ui/PageWrapper";

const CHART_COLORS = ["#2563EB", "#8B5CF6", "#22C55E", "#F59E0B", "#EF4444", "#06B6D4", "#EC4899", "#6B7280"];

const TooltipStyle = {
  background: "white", border: "1px solid #E5E7EB",
  borderRadius: 10, fontSize: 13, boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
};

export default function ReportsClient({ data }: { data: any }) {
  const { months, topProducts, expenseByCategory, summary } = data;

  const summaryCards = [
    { label: "Revenu Total", value: formatCurrency(summary.totalRevenue), icon: <DollarSign size={18} />, color: "#2563EB", bg: "#EFF6FF", change: 12.5 },
    { label: "Dépenses Totales", value: formatCurrency(summary.totalExpenses), icon: <Receipt size={18} />, color: "#DC2626", bg: "#FEF2F2", change: -3.2 },
    { label: "Bénéfice Net", value: formatCurrency(summary.netProfit), icon: <TrendingUp size={18} />, color: summary.netProfit >= 0 ? "#16A34A" : "#DC2626", bg: summary.netProfit >= 0 ? "#F0FDF4" : "#FEF2F2" },
    { label: "Total des Factures", value: summary.invoiceCount, icon: <FileText size={18} />, color: "#8B5CF6", bg: "#F5F3FF" },
    { label: "Dépenses Enregistrées", value: summary.expenseCount, icon: <Receipt size={18} />, color: "#D97706", bg: "#FFFBEB" },
    { label: "Produits", value: summary.productCount, icon: <Package size={18} />, color: "#0891B2", bg: "#ECFEFF" },
  ];

  return (
    <PageWrapper>
      <div style={{ display: "flex", flexDirection: "column", gap: 24, maxWidth: 1400 }}>
        {/* Header */}
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.3px" }}>Rapports Financiers</h2>
          <p style={{ fontSize: 13.5, color: "var(--text-secondary)", marginTop: 2 }}>Aperçu complet des performances de votre entreprise</p>
        </div>

        {/* Summary KPIs */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
          {summaryCards.map(({ label, value, icon, color, bg, change }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="card"
              style={{ padding: "20px 24px", display: "flex", alignItems: "center", gap: 16 }}
            >
              <div style={{ width: 44, height: 44, borderRadius: 12, background: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color }}>
                {icon}
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 12.5, color: "var(--text-secondary)", marginBottom: 4, fontWeight: 500 }}>{label}</p>
                <p style={{ fontSize: 22, fontWeight: 700, color, letterSpacing: "-0.4px" }}>{value}</p>
              </div>
              {change !== undefined && (
                <span style={{
                  display: "flex", alignItems: "center", gap: 3,
                  fontSize: 12.5, fontWeight: 600,
                  color: change >= 0 ? "#16A34A" : "#DC2626",
                  background: change >= 0 ? "#F0FDF4" : "#FEF2F2",
                  padding: "3px 8px", borderRadius: 6,
                }}>
                  {change >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                  {Math.abs(change)}%
                </span>
              )}
            </motion.div>
          ))}
        </div>

        {/* Area chart — trend */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)" }}>Tendance des Revenus et Dépenses</h3>
            <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 2 }}>Performances financières sur 6 mois</p>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={months}>
              <defs>
                <linearGradient id="rG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="eG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.12} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="pG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22C55E" stopOpacity={0.12} />
                  <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: "#9CA3AF", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#9CA3AF", fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`} width={50} />
              <Tooltip contentStyle={TooltipStyle} formatter={(v: any) => formatCurrency(Number(v))} />
              <Legend wrapperStyle={{ fontSize: 13, paddingTop: 16 }} />
              <Area type="monotone" dataKey="revenue" name="Revenus" stroke="#2563EB" strokeWidth={2} fill="url(#rG)" dot={false} />
              <Area type="monotone" dataKey="expenses" name="Dépenses" stroke="#EF4444" strokeWidth={2} fill="url(#eG)" dot={false} />
              <Area type="monotone" dataKey="profit" name="Bénéfice" stroke="#22C55E" strokeWidth={2} fill="url(#pG)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Bottom: top products + expense by category */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {/* Top Products */}
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)", marginBottom: 20 }}>Meilleurs Produits par Revenu</h3>
            {topProducts.length === 0 ? (
              <p style={{ color: "var(--text-muted)", fontSize: 13.5 }}>Aucune donnée de vente</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {topProducts.map((p: any, i: number) => {
                  const maxRev = topProducts[0].revenue;
                  const pct = maxRev ? (p.revenue / maxRev) * 100 : 0;
                  return (
                    <div key={p.name}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, alignItems: "center" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ width: 22, height: 22, borderRadius: 6, background: "var(--blue-light)", color: "var(--blue)", fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>
                            {i + 1}
                          </span>
                          <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>{p.name}</span>
                        </div>
                        <span style={{ fontSize: 14, fontWeight: 700, color: "var(--blue)" }}>{formatCurrency(p.revenue)}</span>
                      </div>
                      <div style={{ height: 6, borderRadius: 3, background: "var(--bg-subtle)", overflow: "hidden" }}>
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.6, delay: i * 0.1 }}
                          style={{ height: "100%", borderRadius: 3, background: `linear-gradient(90deg, #2563EB, #8B5CF6)` }}
                        />
                      </div>
                      <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>{p.quantity} unités vendues</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Expenses by Category */}
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)", marginBottom: 20 }}>Dépenses par Catégorie</h3>
            {expenseByCategory.length === 0 ? (
              <p style={{ color: "var(--text-muted)", fontSize: 13.5 }}>Aucune dépense enregistrée</p>
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={expenseByCategory} layout="vertical" barCategoryGap="25%">
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" horizontal={false} />
                  <XAxis type="number" tick={{ fill: "#9CA3AF", fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
                  <YAxis type="category" dataKey="category" tick={{ fill: "#6B7280", fontSize: 12 }} axisLine={false} tickLine={false} width={90} />
                  <Tooltip contentStyle={TooltipStyle} formatter={(v: any) => formatCurrency(Number(v))} />
                  <Bar dataKey="amount" radius={[0, 6, 6, 0]}>
                    {expenseByCategory.map((_: any, i: number) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Monthly breakdown table */}
        <div className="table-container">
          <div style={{ padding: "20px 20px 0" }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>Répartition Mensuelle</h3>
            <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 16 }}>Données financières détaillées mois par mois</p>
          </div>
          <table className="data-table">
            <thead>
              <tr><th>Mois</th><th>Revenus</th><th>Dépenses</th><th>Bénéfice Net</th><th>Marge</th></tr>
            </thead>
            <tbody>
              {months.map((m: any) => {
                const margin = m.revenue ? ((m.profit / m.revenue) * 100).toFixed(1) : "0.0";
                const isPositive = m.profit >= 0;
                return (
                  <tr key={m.month}>
                    <td style={{ fontWeight: 600 }}>{m.month}</td>
                    <td style={{ color: "var(--blue)", fontWeight: 600 }}>{formatCurrency(m.revenue)}</td>
                    <td style={{ color: "#DC2626" }}>{formatCurrency(m.expenses)}</td>
                    <td>
                      <span style={{ fontWeight: 700, color: isPositive ? "#16A34A" : "#DC2626" }}>
                        {formatCurrency(m.profit)}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${isPositive ? "badge-paid" : "badge-unpaid"}`}>{margin}%</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </PageWrapper>
  );
}
