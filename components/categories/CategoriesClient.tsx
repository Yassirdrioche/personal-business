"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, Folder, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import Modal from "@/components/ui/Modal";
import EmptyState from "@/components/ui/EmptyState";
import PageWrapper from "@/components/ui/PageWrapper";
import type { Category } from "@prisma/client";

export default function CategoriesClient({ initialCategories }: { initialCategories: Category[] }) {
  const [categories, setCategories] = useState(initialCategories);
  const [modalOpen, setModalOpen] = useState(false);
  const [editCategory, setEditCategory] = useState<Category | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({ name: "", type: "product" });

  const openCreate = () => {
    setEditCategory(null);
    setFormData({ name: "", type: "product" });
    setError("");
    setModalOpen(true);
  };

  const openEdit = (c: Category) => {
    setEditCategory(c);
    setFormData({ name: c.name, type: c.type });
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return setError("Le nom de la catégorie est requis");
    
    setLoading(true);
    setError("");

    try {
      const method = editCategory ? "PUT" : "POST";
      const url = editCategory ? `/api/categories/${editCategory.id}` : "/api/categories";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || "Une erreur s'est produite");

      if (editCategory) {
        setCategories(prev => prev.map(c => c.id === data.id ? data : c));
      } else {
        setCategories(prev => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)));
      }
      setModalOpen(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete");
      
      setCategories(prev => prev.filter(c => c.id !== id));
      setDeleteId(null);
    } catch (err: any) {
      alert(err.message); // Simple alert for delete errors (e.g. used in product)
      setDeleteId(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageWrapper>
      <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 1000 }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.3px" }}>Catégories</h2>
            <p style={{ fontSize: 13.5, color: "var(--text-secondary)", marginTop: 2 }}>Gérez les catégories de vos produits et dépenses</p>
          </div>
          <button onClick={openCreate} className="btn btn-primary">
            <Plus size={15} /> Ajouter une Catégorie
          </button>
        </div>

        {/* Table */}
        <div className="table-container">
          {categories.length === 0 ? (
            <EmptyState
              icon={<Folder size={24} />}
              title="Aucune catégorie trouvée"
              description="Ajoutez votre première catégorie pour commencer"
              action={<button onClick={openCreate} className="btn btn-primary"><Plus size={14} />Ajouter une Catégorie</button>}
            />
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Type</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c, i) => (
                  <motion.tr
                    key={c.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: 8,
                          background: "var(--bg-subtle)", border: "1px solid var(--border)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          color: "var(--text-muted)",
                        }}>
                          <Folder size={14} />
                        </div>
                        <p style={{ fontWeight: 600, fontSize: 14, color: "var(--text-primary)" }}>{c.name}</p>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${c.type === "product" ? "badge-blue" : "badge-red"}`}>
                        {c.type === "product" ? "Produit" : "Dépense"}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                        <button onClick={() => openEdit(c)} className="btn btn-secondary" style={{ padding: "6px 10px" }}>
                          <Pencil size={13} />
                        </button>
                        <button onClick={() => setDeleteId(c.id)} className="btn" style={{ padding: "6px 10px", background: "var(--red-light)", color: "var(--red)", border: "1px solid var(--red-subtle)" }}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editCategory ? "Modifier la Catégorie" : "Nouvelle Catégorie"} maxWidth={450}>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {error && <div style={{ padding: "10px 14px", background: "var(--red-light)", color: "var(--red)", borderRadius: 8, fontSize: 13 }}>{error}</div>}
          
          <div>
            <label style={{ display: "block", fontSize: 13.5, fontWeight: 500, color: "var(--text-primary)", marginBottom: 6 }}>Nom de la Catégorie *</label>
            <input
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              placeholder="ex: Logiciels"
              className="input"
              autoFocus
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 13.5, fontWeight: 500, color: "var(--text-primary)", marginBottom: 6 }}>Type *</label>
            <select
              value={formData.type}
              onChange={e => setFormData({ ...formData, type: e.target.value })}
              className="input"
            >
              <option value="product">Produit</option>
              <option value="expense">Dépense</option>
            </select>
          </div>

          <div className="divider" />
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">Annuler</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading && <Loader2 size={14} className="spin" />}
              {editCategory ? "Enregistrer" : "Ajouter la Catégorie"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Supprimer la Catégorie" maxWidth={420}>
        <p style={{ color: "var(--text-secondary)", fontSize: 14, marginBottom: 24, lineHeight: 1.6 }}>
          Êtes-vous sûr de vouloir supprimer cette catégorie ? Cette action est irréversible.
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
