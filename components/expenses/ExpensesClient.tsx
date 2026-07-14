"use client";

import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { expenseSchema, type ExpenseInput } from "@/lib/validations";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Plus, Pencil, Trash2, Search, Receipt, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import Modal from "@/components/ui/Modal";
import EmptyState from "@/components/ui/EmptyState";
import PageWrapper from "@/components/ui/PageWrapper";
import type { Product } from "@prisma/client";

const CATEGORY_COLORS: Record<string, string> = {
  Rent: "#2563EB", Utilities: "#8B5CF6", Salaries: "#22C55E", Marketing: "#F59E0B",
  Supplies: "#06B6D4", Transport: "#EF4444", Maintenance: "#EC4899", Other: "#6B7280",
};

interface ExpenseWithProduct {
  id: string; title: string; amount: number; category: string;
  description: string | null; date: Date; product: { name: string } | null;
}

export default function ExpensesClient({ initialExpenses, products, categories }: { initialExpenses: ExpenseWithProduct[], products: Product[], categories: string[] }) {
  const [expenses, setExpenses] = useState(initialExpenses);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editExpense, setEditExpense] = useState<ExpenseWithProduct | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ExpenseInput>({
    resolver: zodResolver(expenseSchema) as any,
  });

  const filtered = useMemo(() => expenses.filter(e => {
    const matchSearch = e.title.toLowerCase().includes(search.toLowerCase());
    const matchCat = catFilter === "all" || e.category === catFilter;
    return matchSearch && matchCat;
  }), [expenses, search, catFilter]);

  const chartData = useMemo(() => {
    const grouped: Record<string, number> = {};
    expenses.forEach(e => { grouped[e.category] = (grouped[e.category] ?? 0) + e.amount; });
    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  }, [expenses]);

  const totalExpenses = expenses.reduce((a, e) => a + e.amount, 0);
  const thisMonthExpenses = expenses
    .filter(e => new Date(e.date).getMonth() === new Date().getMonth())
    .reduce((a, e) => a + e.amount, 0);

  const openCreate = () => { setEditExpense(null); reset({}); setModalOpen(true); };
  const openEdit = (e: ExpenseWithProduct) => {
    setEditExpense(e);
    reset({ title: e.title, amount: e.amount, category: e.category, description: e.description ?? "" });
    setModalOpen(true);
  };

  const onSubmit = async (data: ExpenseInput) => {
    setLoading(true);
    const method = editExpense ? "PUT" : "POST";
    const url = editExpense ? `/api/expenses/${editExpense.id}` : "/api/expenses";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    setLoading(false);
    if (res.ok) {
      const saved = await res.json();
      if (editExpense) setExpenses(prev => prev.map(e => e.id === saved.id ? saved : e));
      else setExpenses(prev => [saved, ...prev]);
      setModalOpen(false);
    }
  };

  const handleDelete = async (id: string) => {
    setLoading(true);
    await fetch(`/api/expenses/${id}`, { method: "DELETE" });
    setExpenses(prev => prev.filter(e => e.id !== id));
    setDeleteId(null);
    setLoading(false);
  };

  return (
    <PageWrapper>
      <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 1400 }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.3px" }}>Dépenses</h2>
            <p style={{ fontSize: 13.5, color: "var(--text-secondary)", marginTop: 2 }}>Enregistrez et catégorisez les dépenses</p>
          </div>
          <button onClick={openCreate} className="btn btn-primary"><Plus size={15} />Ajouter une Dépense</button>
        </div>

        {/* Top row: stats + chart */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 20 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
              {[
                { label: "Dépenses Totales", value: formatCurrency(totalExpenses), color: "#DC2626" },
                { label: "Ce Mois-ci", value: formatCurrency(thisMonthExpenses), color: "#D97706" },
                { label: "Catégories Utilisées", value: new Set(expenses.map(e => e.category)).size, color: "var(--blue)" },
              ].map(s => (
                <div key={s.label} className="card" style={{ padding: "16px 20px" }}>
                  <p style={{ fontSize: 21, fontWeight: 700, color: s.color }}>{s.value}</p>
                  <p style={{ fontSize: 12.5, color: "var(--text-secondary)", marginTop: 4 }}>{s.label}</p>
                </div>
              ))}
            </div>

            {/* Toolbar */}
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ position: "relative", flex: 1, maxWidth: 300 }}>
                <Search size={14} style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher des dépenses..." className="input" style={{ paddingLeft: 34 }} />
              </div>
              <select value={catFilter} onChange={e => setCatFilter(e.target.value)} className="input" style={{ width: 180 }}>
                <option value="all">Toutes les catégories</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {/* Pie Chart */}
          <div className="card" style={{ padding: 20 }}>
            <p style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)", marginBottom: 4 }}>Par Catégorie</p>
            {chartData.length === 0 ? (
              <div style={{ textAlign: "center", color: "var(--text-muted)", paddingTop: 40, fontSize: 13 }}>Aucune donnée</div>
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={chartData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value" paddingAngle={2}>
                    {chartData.map(entry => (
                      <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] ?? "#6B7280"} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v: any) => formatCurrency(Number(v))}
                    contentStyle={{ background: "white", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12, boxShadow: "var(--shadow-lg)" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="table-container">
          {filtered.length === 0 ? (
            <EmptyState icon={<Receipt size={24} />} title="Aucune dépense trouvée"
              description="Ajoutez votre première dépense pour commencer le suivi"
              action={<button onClick={openCreate} className="btn btn-primary"><Plus size={14} />Ajouter une Dépense</button>} />
          ) : (
            <table className="data-table">
              <thead>
                <tr><th>Titre</th><th>Catégorie</th><th>Montant</th><th>Produit</th><th>Date</th><th style={{ textAlign: "right" }}>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map((e, i) => (
                  <motion.tr key={e.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}>
                    <td>
                      <p style={{ fontWeight: 600, fontSize: 13.5 }}>{e.title}</p>
                      {e.description && <p style={{ fontSize: 12, color: "var(--text-muted)" }}>{e.description}</p>}
                    </td>
                    <td>
                      <span className="badge" style={{
                        color: CATEGORY_COLORS[e.category] ?? "var(--text-secondary)",
                        background: `${CATEGORY_COLORS[e.category] || "var(--bg-subtle)"}15`,
                        borderColor: `${CATEGORY_COLORS[e.category] || "var(--border)"}30`,
                      }}>
                        {e.category}
                      </span>
                    </td>
                    <td style={{ fontWeight: 700, color: "#DC2626" }}>{formatCurrency(e.amount)}</td>
                    <td style={{ color: "var(--text-secondary)", fontSize: 13 }}>{e.product?.name ?? "—"}</td>
                    <td style={{ color: "var(--text-secondary)", fontSize: 13 }}>{formatDate(e.date)}</td>
                    <td>
                      <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                        <button onClick={() => openEdit(e)} className="btn btn-secondary" style={{ padding: "6px 10px" }}><Pencil size={13} /></button>
                        <button onClick={() => setDeleteId(e.id)} className="btn" style={{ padding: "6px 10px", background: "var(--red-light)", color: "var(--red)", border: "1px solid var(--red-subtle)" }}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Create/Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editExpense ? "Modifier la Dépense" : "Nouvelle Dépense"}>
        <form onSubmit={handleSubmit(onSubmit as any)} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div style={{ gridColumn: "1/-1" }}>
              <label style={{ display: "block", fontSize: 13.5, fontWeight: 500, color: "var(--text-primary)", marginBottom: 6 }}>Titre *</label>
              <input {...register("title")} placeholder="ex: Loyer du bureau — Juillet" className={`input ${errors.title ? "error" : ""}`} />
              {errors.title && <p style={{ color: "var(--red)", fontSize: 12, marginTop: 4 }}>{errors.title.message}</p>}
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13.5, fontWeight: 500, color: "var(--text-primary)", marginBottom: 6 }}>Montant *</label>
              <input {...register("amount")} type="number" step="0.01" placeholder="0.00" className={`input ${errors.amount ? "error" : ""}`} />
              {errors.amount && <p style={{ color: "var(--red)", fontSize: 12, marginTop: 4 }}>{errors.amount.message}</p>}
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13.5, fontWeight: 500, color: "var(--text-primary)", marginBottom: 6 }}>Catégorie *</label>
              <select {...register("category")} className={`input ${errors.category ? "error" : ""}`}>
                <option value="">Sélectionnez une catégorie...</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.category && <p style={{ color: "var(--red)", fontSize: 12, marginTop: 4 }}>{errors.category.message}</p>}
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13.5, fontWeight: 500, color: "var(--text-primary)", marginBottom: 6 }}>Date</label>
              <input {...register("date")} type="date" className="input" />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13.5, fontWeight: 500, color: "var(--text-primary)", marginBottom: 6 }}>Produit Lié</label>
              <select {...register("productId")} className="input">
                <option value="">Aucun</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13.5, fontWeight: 500, color: "var(--text-primary)", marginBottom: 6 }}>Description</label>
              <input {...register("description")} placeholder="Note optionnelle" className="input" />
            </div>
          </div>
          <div className="divider" />
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">Annuler</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading && <Loader2 size={14} className="spin" />}
              {editExpense ? "Enregistrer" : "Ajouter la Dépense"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Supprimer la Dépense" maxWidth={420}>
        <p style={{ color: "var(--text-secondary)", fontSize: 14, marginBottom: 24 }}>
          Êtes-vous sûr de vouloir supprimer cette dépense ? Cette action est irréversible.
        </p>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button onClick={() => setDeleteId(null)} className="btn btn-secondary">Annuler</button>
          <button onClick={() => deleteId && handleDelete(deleteId)} disabled={loading} className="btn btn-danger">
            {loading && <Loader2 size={14} className="spin" />} Supprimer
          </button>
        </div>
      </Modal>
    </PageWrapper>
  );
}
