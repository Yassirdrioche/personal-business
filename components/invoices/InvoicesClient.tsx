"use client";

import { useState, useMemo } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { invoiceSchema, type InvoiceInput } from "@/lib/validations";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Plus, Search, X, FileText, Loader2, PlusCircle, MinusCircle, Eye, Printer } from "lucide-react";
import { motion } from "framer-motion";
import Modal from "@/components/ui/Modal";
import EmptyState from "@/components/ui/EmptyState";
import PageWrapper from "@/components/ui/PageWrapper";
import type { Product } from "@prisma/client";

interface InvoiceWithItems {
  id: string; invoiceNumber: string; customerName: string;
  customerEmail: string | null; totalAmount: number; paidAmount: number;
  status: string; createdAt: Date;
  items: { id: string; name: string; quantity: number; unitPrice: number; subtotal: number; productId: string | null }[];
}

export default function InvoicesClient({ initialInvoices, products }: { initialInvoices: InvoiceWithItems[]; products: Product[] }) {
  const [invoices, setInvoices] = useState(initialInvoices);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [viewInvoice, setViewInvoice] = useState<InvoiceWithItems | null>(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, control, watch, setValue, reset, formState: { errors } } = useForm<InvoiceInput>({
    resolver: zodResolver(invoiceSchema) as any,
    defaultValues: { items: [{ name: "", quantity: 1, unitPrice: 0, subtotal: 0 }] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const watchItems = watch("items");
  const totalAmount = watchItems?.reduce((acc, item) => acc + (Number(item.quantity) * Number(item.unitPrice) || 0), 0) ?? 0;

  const filtered = useMemo(() => invoices.filter(inv => {
    const matchSearch = inv.customerName.toLowerCase().includes(search.toLowerCase()) || inv.invoiceNumber.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || inv.status === statusFilter;
    return matchSearch && matchStatus;
  }), [invoices, search, statusFilter]);

  const openCreate = () => { reset({ items: [{ name: "", quantity: 1, unitPrice: 0, subtotal: 0 }] }); setModalOpen(true); };

  const onSubmit = async (data: InvoiceInput) => {
    setLoading(true);
    const items = data.items.map(item => ({ ...item, subtotal: Number(item.quantity) * Number(item.unitPrice) }));
    const total = items.reduce((a, i) => a + i.subtotal, 0);
    const paid = Number(data.paidAmount) ?? 0;
    const status = paid >= total && total > 0 ? "paid" : paid > 0 ? "partial" : "unpaid";
    const res = await fetch("/api/invoices", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, items, totalAmount: total, status }),
    });
    setLoading(false);
    if (res.ok) { const saved = await res.json(); setInvoices(prev => [saved, ...prev]); setModalOpen(false); }
  };

  const handleProductSelect = (index: number, productId: string) => {
    const product = products.find(p => p.id === productId);
    if (product) {
      setValue(`items.${index}.name`, product.name);
      setValue(`items.${index}.unitPrice`, product.sellingPrice);
    }
  };

  const totalRevenue = invoices.reduce((a, i) => a + i.paidAmount, 0);
  const totalPending = invoices.reduce((a, i) => a + (i.totalAmount - i.paidAmount), 0);

  return (
    <PageWrapper>
      <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 1400 }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.3px" }}>Factures</h2>
            <p style={{ fontSize: 13.5, color: "var(--text-secondary)", marginTop: 2 }}>Suivez les ventes et les paiements clients</p>
          </div>
          <button onClick={openCreate} className="btn btn-primary"><Plus size={15} />Nouvelle Facture</button>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
          {[
            { label: "Total des Factures", value: invoices.length, color: "var(--text-primary)" },
            { label: "Revenu Encaissé", value: formatCurrency(totalRevenue), color: "#16A34A" },
            { label: "Solde en Attente", value: formatCurrency(totalPending), color: "#D97706" },
            { label: "Impayé", value: invoices.filter(i => i.status === "unpaid").length, color: "#DC2626" },
          ].map(s => (
            <div key={s.label} className="card" style={{ padding: "16px 20px" }}>
              <p style={{ fontSize: 21, fontWeight: 700, color: s.color }}>{s.value}</p>
              <p style={{ fontSize: 12.5, color: "var(--text-secondary)", marginTop: 4 }}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <div style={{ position: "relative", flex: 1, maxWidth: 320 }}>
            <Search size={14} style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher des factures..." className="input" style={{ paddingLeft: 34 }} />
          </div>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="input" style={{ width: 160 }}>
            <option value="all">Tous les Statuts</option>
            <option value="paid">Payé</option>
            <option value="partial">Partiel</option>
            <option value="unpaid">Impayé</option>
          </select>
        </div>

        {/* Table */}
        <div className="table-container">
          {filtered.length === 0 ? (
            <EmptyState icon={<FileText size={24} />} title="Aucune facture trouvée"
              description="Créez votre première facture pour commencer"
              action={<button onClick={openCreate} className="btn btn-primary"><Plus size={14} />Nouvelle Facture</button>} />
          ) : (
            <table className="data-table">
              <thead><tr><th>Facture</th><th>Client</th><th>Total</th><th>Payé</th><th>Solde</th><th>Statut</th><th>Date</th><th style={{ textAlign: "right" }}>Actions</th></tr></thead>
              <tbody>
                {filtered.map((inv, i) => (
                  <motion.tr key={inv.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}>
                    <td><span style={{ fontWeight: 600, color: "var(--blue)", fontSize: 13 }}>{inv.invoiceNumber}</span></td>
                    <td>
                      <p style={{ fontWeight: 600, fontSize: 13.5 }}>{inv.customerName}</p>
                      {inv.customerEmail && <p style={{ fontSize: 12, color: "var(--text-muted)" }}>{inv.customerEmail}</p>}
                    </td>
                    <td style={{ fontWeight: 700 }}>{formatCurrency(inv.totalAmount)}</td>
                    <td style={{ color: "#16A34A", fontWeight: 600 }}>{formatCurrency(inv.paidAmount)}</td>
                    <td style={{ color: inv.totalAmount - inv.paidAmount > 0 ? "#D97706" : "var(--text-muted)", fontWeight: 600 }}>{formatCurrency(inv.totalAmount - inv.paidAmount)}</td>
                    <td><span className={`badge badge-${inv.status}`}>{inv.status}</span></td>
                    <td style={{ color: "var(--text-secondary)", fontSize: 13 }}>{formatDate(inv.createdAt)}</td>
                    <td style={{ textAlign: "right" }}>
                      <button onClick={() => setViewInvoice(inv)} className="btn btn-secondary" style={{ padding: "6px 12px", fontSize: 13 }}>
                        <Eye size={13} /> Voir
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Create Invoice Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Créer une Nouvelle Facture" maxWidth={660}>
        <form onSubmit={handleSubmit(onSubmit as any)} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div>
              <label style={{ display: "block", fontSize: 13.5, fontWeight: 500, color: "var(--text-primary)", marginBottom: 6 }}>Nom du Client *</label>
              <input {...register("customerName")} placeholder="John Doe" className={`input ${errors.customerName ? "error" : ""}`} />
              {errors.customerName && <p style={{ color: "var(--red)", fontSize: 12, marginTop: 4 }}>{errors.customerName.message}</p>}
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13.5, fontWeight: 500, color: "var(--text-primary)", marginBottom: 6 }}>Email</label>
              <input {...register("customerEmail")} type="email" placeholder="client@email.com" className="input" />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13.5, fontWeight: 500, color: "var(--text-primary)", marginBottom: 6 }}>Téléphone</label>
              <input {...register("customerPhone")} placeholder="+1 555 0000" className="input" />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13.5, fontWeight: 500, color: "var(--text-primary)", marginBottom: 6 }}>Montant Payé ($)</label>
              <input {...register("paidAmount")} type="number" step="0.01" placeholder="0.00" className="input" />
            </div>
          </div>

          {/* Line Items */}
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <label style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>Articles</label>
              <button type="button" onClick={() => append({ name: "", quantity: 1, unitPrice: 0, subtotal: 0 })}
                className="btn btn-secondary" style={{ fontSize: 13, padding: "5px 12px" }}>
                <PlusCircle size={14} /> Ajouter un Article
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {fields.map((field, i) => (
                <div key={field.id} style={{
                  display: "grid", gridTemplateColumns: "1fr 80px 100px auto",
                  gap: 8, padding: 12, borderRadius: 10,
                  background: "var(--bg-subtle)", border: "1px solid var(--border)",
                }}>
                  <div>
                    <select onChange={e => handleProductSelect(i, e.target.value)} className="input" style={{ marginBottom: 6, fontSize: 12.5 }}>
                      <option value="">Sélectionner un produit (optionnel)...</option>
                      {products.map(p => <option key={p.id} value={p.id}>{p.name} — {formatCurrency(p.sellingPrice)}</option>)}
                    </select>
                    <input {...register(`items.${i}.name`)} placeholder="Description de l'article" className="input" style={{ fontSize: 13 }} />
                  </div>
                  <input {...register(`items.${i}.quantity`)} type="number" placeholder="Qté" className="input" min={1} style={{ fontSize: 13 }} />
                  <input {...register(`items.${i}.unitPrice`)} type="number" step="0.01" placeholder="Prix" className="input" style={{ fontSize: 13 }} />
                  <button type="button" onClick={() => remove(i)} disabled={fields.length === 1}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "#DC2626", padding: "4px" }}>
                    <MinusCircle size={18} />
                  </button>
                </div>
              ))}
            </div>
            {errors.items && <p style={{ color: "var(--red)", fontSize: 12, marginTop: 6 }}>{errors.items.message as string}</p>}
          </div>

          {/* Total bar */}
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            padding: "14px 18px", borderRadius: 10,
            background: "var(--blue-light)", border: "1px solid var(--blue-subtle)",
          }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: "var(--blue)" }}>Total de la Facture</span>
            <span style={{ fontSize: 22, fontWeight: 800, color: "var(--blue)" }}>{formatCurrency(totalAmount)}</span>
          </div>

          <div className="divider" />
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">Annuler</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading && <Loader2 size={14} className="spin" />} Créer la Facture
            </button>
          </div>
        </form>
      </Modal>

      {/* View Invoice Modal */}
      {viewInvoice && (
        <Modal open={!!viewInvoice} onClose={() => setViewInvoice(null)} title={`Facture ${viewInvoice.invoiceNumber}`}>
          <div className="print-area" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Header for Print only */}
            <div className="print-only" style={{ display: "none", marginBottom: 20 }}>
              <h2 style={{ fontSize: 24, fontWeight: 800 }}>FACTURE {viewInvoice.invoiceNumber}</h2>
              <p style={{ color: "var(--text-secondary)" }}>Merci pour votre confiance !</p>
            </div>

            <div style={{ display: "flex", gap: 12 }}>
              <div className="card" style={{ flex: 1, padding: "14px 16px" }}>
                <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>Client</p>
                <p style={{ fontWeight: 600, fontSize: 14 }}>{viewInvoice.customerName}</p>
                {viewInvoice.customerEmail && <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>{viewInvoice.customerEmail}</p>}
              </div>
              <div className="card" style={{ flex: 1, padding: "14px 16px" }}>
                <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>Date & Statut</p>
                <p style={{ fontWeight: 600, fontSize: 14 }}>{formatDate(viewInvoice.createdAt)}</p>
                <span className={`badge badge-${viewInvoice.status}`}>{viewInvoice.status}</span>
              </div>
            </div>

            <div style={{ border: "1px solid var(--border)", borderRadius: 10, overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead style={{ background: "#FAFAFA" }}>
                  <tr>
                    {["Article", "Qté", "Prix Unitaire", "Sous-total"].map(h => (
                      <th key={h} style={{ padding: "9px 14px", textAlign: h === "Article" ? "left" : "right", fontWeight: 600, color: "var(--text-secondary)", borderBottom: "1px solid var(--border)", fontSize: 12 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {viewInvoice.items.map(item => (
                    <tr key={item.id} style={{ borderBottom: "1px solid var(--border)" }}>
                      <td style={{ padding: "10px 14px", fontWeight: 500 }}>{item.name}</td>
                      <td style={{ padding: "10px 14px", textAlign: "right", color: "var(--text-secondary)" }}>{item.quantity}</td>
                      <td style={{ padding: "10px 14px", textAlign: "right", color: "var(--text-secondary)" }}>{formatCurrency(item.unitPrice)}</td>
                      <td style={{ padding: "10px 14px", textAlign: "right", fontWeight: 600 }}>{formatCurrency(item.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "14px 0" }}>
              {[
                { label: "Sous-total", value: formatCurrency(viewInvoice.totalAmount), color: "var(--text-primary)" },
                { label: "Montant Payé", value: formatCurrency(viewInvoice.paidAmount), color: "#16A34A" },
                { label: "Solde Dû", value: formatCurrency(viewInvoice.totalAmount - viewInvoice.paidAmount), color: "#D97706" },
              ].map(({ label, value, color }) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 14, color: "var(--text-secondary)" }}>{label}</span>
                  <span style={{ fontSize: 15, fontWeight: 700, color }}>{value}</span>
                </div>
              ))}
            </div>

            <div className="no-print" style={{ display: "flex", justifyContent: "flex-end", marginTop: 10 }}>
              <button onClick={() => window.print()} className="btn btn-primary">
                <Printer size={15} /> Imprimer / Enregistrer en PDF
              </button>
            </div>
          </div>
        </Modal>
      )}
    </PageWrapper>
  );
}
