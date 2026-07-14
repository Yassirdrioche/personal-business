"use client";

import { usePathname } from "next/navigation";
import { Bell, Search, ChevronRight } from "lucide-react";
import { useState } from "react";

const pageMeta: Record<string, { title: string; crumbs: string[] }> = {
  "/dashboard": { title: "Tableau de bord", crumbs: ["Accueil", "Tableau de bord"] },
  "/products":  { title: "Produits",  crumbs: ["Accueil", "Produits"] },
  "/invoices":  { title: "Factures",  crumbs: ["Accueil", "Factures"] },
  "/expenses":  { title: "Dépenses",  crumbs: ["Accueil", "Dépenses"] },
  "/reports":   { title: "Rapports",   crumbs: ["Accueil", "Rapports"] },
  "/categories": { title: "Catégories", crumbs: ["Accueil", "Catégories"] },
};

export default function Topbar({ userName }: { userName?: string }) {
  const pathname = usePathname();
  const [searchFocus, setSearchFocus] = useState(false);
  const current = Object.entries(pageMeta).find(([key]) =>
    pathname === key || pathname.startsWith(key + "/")
  );
  const { title, crumbs } = current?.[1] ?? { title: "Tableau de bord", crumbs: ["Accueil"] };

  return (
    <header style={{
      height: 60,
      borderBottom: "1px solid var(--border)",
      background: "var(--surface)",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 24px",
      flexShrink: 0,
      position: "sticky",
      top: 0,
      zIndex: 40,
      gap: 16,
    }}>
      {/* Left — Breadcrumb + Title */}
      <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          {crumbs.map((crumb, i) => (
            <span key={i} style={{ display: "flex", alignItems: "center", gap: 5 }}>
              {i > 0 && <ChevronRight size={12} style={{ color: "var(--text-muted)" }} />}
              <span style={{
                fontSize: 12,
                color: i === crumbs.length - 1 ? "var(--text-secondary)" : "var(--text-muted)",
                fontWeight: i === crumbs.length - 1 ? 500 : 400,
              }}>
                {crumb}
              </span>
            </span>
          ))}
        </div>
        <h1 style={{ fontSize: 15.5, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.2px" }}>
          {title}
        </h1>
      </div>

      {/* Right */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {/* Search */}
        <div style={{
          display: "flex", alignItems: "center", gap: 8,
          background: searchFocus ? "var(--surface)" : "var(--bg-subtle)",
          border: `1px solid ${searchFocus ? "var(--blue)" : "var(--border)"}`,
          borderRadius: 9,
          padding: "6px 12px",
          transition: "all 0.15s ease",
          boxShadow: searchFocus ? "0 0 0 3px rgba(37,99,235,0.1)" : "none",
          width: searchFocus ? 220 : 180,
        }}>
          <Search size={14} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
          <input
            type="text"
            placeholder="Rechercher..."
            onFocus={() => setSearchFocus(true)}
            onBlur={() => setSearchFocus(false)}
            style={{
              background: "none", border: "none", outline: "none",
              fontSize: 13.5, color: "var(--text-primary)", width: "100%",
              fontFamily: "inherit",
            }}
          />
        </div>

        {/* Notifications */}
        <button
          className="btn btn-ghost"
          style={{ padding: "7px 8px", borderRadius: 9, position: "relative" }}
        >
          <Bell size={17} />
          <span style={{
            position: "absolute", top: 5, right: 5,
            width: 7, height: 7, borderRadius: "50%",
            background: "var(--blue)", border: "1.5px solid white",
          }} />
        </button>

        {/* Avatar */}
        <button style={{
          display: "flex", alignItems: "center", gap: 8,
          background: "none", border: "1px solid var(--border)",
          borderRadius: 10, padding: "5px 10px 5px 5px",
          cursor: "pointer", transition: "all 0.15s ease",
          fontFamily: "inherit",
        }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--border-strong)"; (e.currentTarget as HTMLButtonElement).style.background = "var(--bg-subtle)"; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--border)"; (e.currentTarget as HTMLButtonElement).style.background = "none"; }}
        >
          <div style={{
            width: 28, height: 28, borderRadius: 8,
            background: "var(--blue)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 12, fontWeight: 700, color: "white",
            flexShrink: 0,
          }}>
            {userName?.charAt(0)?.toUpperCase() ?? "A"}
          </div>
          <span style={{ fontSize: 13.5, fontWeight: 500, color: "var(--text-primary)" }}>
            {userName?.split(" ")[0] ?? "Admin"}
          </span>
        </button>
      </div>
    </header>
  );
}
