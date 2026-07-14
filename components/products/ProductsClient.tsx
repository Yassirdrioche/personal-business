"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { productSchema, type ProductInput } from "@/lib/validations";
import { formatCurrency } from "@/lib/utils";
import { Plus, Pencil, Trash2, Search, Package, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import Modal from "@/components/ui/Modal";
import EmptyState from "@/components/ui/EmptyState";
import PageWrapper from "@/components/ui/PageWrapper";
import type { Product } from "@prisma/client";


const CATEGORY_COLORS: Record<string, string> = {
  Electronics: "badge-blue", Clothing: "badge-purple", "Food & Beverage": "badge-neutral",
  "Office Supplies": "badge-neutral", Tools: "badge-neutral", Other: "badge-neutral",
};

export default function ProductsClient({ initialProducts, categories }: { initialProducts: Product[], categories: string[] }) {
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProductInput>({
    resolver: zodResolver(productSchema) as any,
  });

  const filtered = useMemo(() =>
    products.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase());
      const matchCat = categoryFilter === "all" || p.category === categoryFilter;
      return matchSearch && matchCat;
    }), [products, search, categoryFilter]);

  const openCreate = () => { setEditProduct(null); reset({}); setModalOpen(true); };
  const openEdit = (p: Product) => {
    setEditProduct(p);
    reset({ name: p.name, category: p.category, description: p.description ?? "", purchasePrice: p.purchasePrice, sellingPrice: p.sellingPrice, stock: p.stock });
    setModalOpen(true);
  };

  const onSubmit = async (data: ProductInput) => {
    setLoading(true);
    const method = editProduct ? "PUT" : "POST";
    const url = editProduct ? `/api/products/${editProduct.id}` : "/api/products";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    setLoading(false);
    if (res.ok) {
      const saved = await res.json();
      if (editProduct) setProducts(prev => prev.map(p => p.id === saved.id ? saved : p));
      else setProducts(prev => [saved, ...prev]);
      setModalOpen(false);
    }
  };

  const handleDelete = async (id: string) => {
    setLoading(true);
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    setProducts(prev => prev.filter(p => p.id !== id));
    setDeleteId(null);
    setLoading(false);
  };

  const avgMargin = products.length
    ? (products.reduce((a, p) => a + (p.sellingPrice - p.purchasePrice) / p.purchasePrice * 100, 0) / products.length).toFixed(1)
    : "0.0";

  return (
    <PageWrapper>
      <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 1400 }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.3px" }}>Produits</h2>
            <p style={{ fontSize: 13.5, color: "var(--text-secondary)", marginTop: 2 }}>Gérez votre catalogue de produits et votre inventaire</p>
          </div>
          <button onClick={openCreate} className="btn btn-primary">
            <Plus size={15} /> Ajouter un Produit
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
          {[
            { label: "Total des Produits", value: products.length, color: "var(--text-primary)" },
            { label: "Unités de Stock Totales", value: products.reduce((a, p) => a + p.stock, 0), color: "#8B5CF6" },
            { label: "Marge Bénéficiaire Moy", value: `${avgMargin}%`, color: "#22C55E" },
          ].map(s => (
            <div key={s.label} className="card" style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 6, borderRadius: 3, alignSelf: "stretch", background: s.color, flexShrink: 0 }} />
              <div>
                <p style={{ fontSize: 21, fontWeight: 700, color: s.color }}>{s.value}</p>
                <p style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <div style={{ position: "relative", flex: 1, maxWidth: 320 }}>
            <Search size={14} style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher des produits..." className="input" style={{ paddingLeft: 34 }} />
          </div>
          <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="input" style={{ width: 180 }}>
            <option value="all">Toutes les catégories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Table */}
        <div className="table-container">
          {filtered.length === 0 ? (
            <EmptyState
              icon={<Package size={24} />}
              title="Aucun produit trouvé"
              description="Ajoutez votre premier produit pour commencer"
              action={<button onClick={openCreate} className="btn btn-primary"><Plus size={14} />Ajouter un Produit</button>}
            />
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Produit</th>
                  <th>Catégorie</th>
                  <th>Coût</th>
                  <th>Prix</th>
                  <th>Marge</th>
                  <th>Stock</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, i) => {
                  const margin = ((p.sellingPrice - p.purchasePrice) / p.purchasePrice * 100).toFixed(1);
                  const isLowStock = p.stock < 10;
                  return (
                    <motion.tr
                      key={p.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.04 }}
                    >
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{
                            width: 34, height: 34, borderRadius: 9,
                            background: "var(--bg-subtle)", border: "1px solid var(--border)",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            flexShrink: 0,
                          }}>
                            <Package size={15} style={{ color: "var(--text-muted)" }} />
                          </div>
                          <div>
                            <p style={{ fontWeight: 600, fontSize: 13.5 }}>{p.name}</p>
                            {p.description && <p style={{ fontSize: 12, color: "var(--text-muted)" }}>{p.description}</p>}
                          </div>
                        </div>
                      </td>
                      <td><span className={`badge ${CATEGORY_COLORS[p.category] ?? "badge-neutral"}`}>{p.category}</span></td>
                      <td style={{ color: "var(--text-secondary)" }}>{formatCurrency(p.purchasePrice)}</td>
                      <td style={{ fontWeight: 600 }}>{formatCurrency(p.sellingPrice)}</td>
                      <td>
                        <span style={{ fontSize: 13, fontWeight: 600, color: Number(margin) >= 30 ? "#16A34A" : Number(margin) >= 10 ? "#D97706" : "#DC2626" }}>
                          {margin}%
                        </span>
                      </td>
                      <td>
                        <span style={{
                          fontSize: 13, fontWeight: 600,
                          color: isLowStock ? (p.stock === 0 ? "#DC2626" : "#D97706") : "#16A34A",
                        }}>
                          {p.stock} {isLowStock && p.stock === 0 ? "— Rupture" : isLowStock ? "— Faible" : ""}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                          <button onClick={() => openEdit(p)} className="btn btn-secondary" style={{ padding: "6px 10px" }}>
                            <Pencil size={13} />
                          </button>
                          <button onClick={() => setDeleteId(p.id)} className="btn" style={{ padding: "6px 10px", background: "var(--red-light)", color: "var(--red)", border: "1px solid var(--red-subtle)" }}>
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Create/Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editProduct ? "Modifier le Produit" : "Nouveau Produit"}>
        <form onSubmit={handleSubmit(onSubmit as any)} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div style={{ gridColumn: "1/-1" }}>
              <label style={{ display: "block", fontSize: 13.5, fontWeight: 500, color: "var(--text-primary)", marginBottom: 6 }}>Nom du Produit *</label>
              <input {...register("name")} placeholder="ex: Casque Premium" className={`input ${errors.name ? "error" : ""}`} />
              {errors.name && <p style={{ color: "var(--red)", fontSize: 12, marginTop: 4 }}>{errors.name.message}</p>}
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
              <label style={{ display: "block", fontSize: 13.5, fontWeight: 500, color: "var(--text-primary)", marginBottom: 6 }}>Quantité en Stock</label>
              <input {...register("stock")} type="number" placeholder="0" className="input" />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13.5, fontWeight: 500, color: "var(--text-primary)", marginBottom: 6 }}>Prix d'Achat *</label>
              <input {...register("purchasePrice")} type="number" step="0.01" placeholder="0.00" className={`input ${errors.purchasePrice ? "error" : ""}`} />
              {errors.purchasePrice && <p style={{ color: "var(--red)", fontSize: 12, marginTop: 4 }}>{errors.purchasePrice.message}</p>}
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13.5, fontWeight: 500, color: "var(--text-primary)", marginBottom: 6 }}>Prix de Vente *</label>
              <input {...register("sellingPrice")} type="number" step="0.01" placeholder="0.00" className={`input ${errors.sellingPrice ? "error" : ""}`} />
              {errors.sellingPrice && <p style={{ color: "var(--red)", fontSize: 12, marginTop: 4 }}>{errors.sellingPrice.message}</p>}
            </div>
            <div style={{ gridColumn: "1/-1" }}>
              <label style={{ display: "block", fontSize: 13.5, fontWeight: 500, color: "var(--text-primary)", marginBottom: 6 }}>Description</label>
              <textarea {...register("description")} placeholder="Description optionnelle..." className="input" rows={3} />
            </div>
          </div>
          <div className="divider" />
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">Annuler</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading && <Loader2 size={14} className="spin" />}
              {editProduct ? "Enregistrer" : "Ajouter le Produit"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Supprimer le Produit" maxWidth={420}>
        <p style={{ color: "var(--text-secondary)", fontSize: 14, marginBottom: 24, lineHeight: 1.6 }}>
          Êtes-vous sûr de vouloir supprimer ce produit ? Cette action est irréversible.
        </p>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button onClick={() => setDeleteId(null)} className="btn btn-secondary">Annuler</button>
          <button onClick={() => deleteId && handleDelete(deleteId)} disabled={loading} className="btn btn-danger">
            {loading && <Loader2 size={14} className="spin" />}
            Supprimer
          </button>
        </div>
      </Modal>
    </PageWrapper>
  );
}
