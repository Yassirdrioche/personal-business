"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { motion } from "framer-motion";
import {
  LayoutDashboard, Package, FileText, Receipt,
  BarChart3, LogOut, BarChart2, ChevronRight, Folder,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/products", label: "Produits", icon: Package },
  { href: "/invoices", label: "Factures", icon: FileText },
  { href: "/expenses", label: "Dépenses", icon: Receipt },
  { href: "/categories", label: "Catégories", icon: Folder },
  { href: "/reports", label: "Rapports", icon: BarChart3 },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside style={{
      width: 232,
      minHeight: "100vh",
      background: "var(--surface)",
      borderRight: "1px solid var(--border)",
      display: "flex",
      flexDirection: "column",
      padding: "0 12px 20px",
      flexShrink: 0,
      position: "sticky",
      top: 0,
      height: "100vh",
      overflowY: "auto",
    }}>
      {/* Logo */}
      <div style={{ padding: "20px 8px 24px", borderBottom: "1px solid var(--border)", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 10,
            background: "var(--blue)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "var(--shadow-blue)",
            flexShrink: 0,
          }}>
            <BarChart2 size={18} color="white" strokeWidth={2.5} />
          </div>
          <div>
            <span style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.3px" }}>BizDash</span>
            <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: -1 }}>Business Suite</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
        <p style={{
          fontSize: 11, fontWeight: 600, color: "var(--text-muted)",
          textTransform: "uppercase", letterSpacing: "0.08em",
          padding: "0 12px", marginBottom: 6,
        }}>Menu Principal</p>

        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link key={href} href={href} className={`sidebar-link ${active ? "active" : ""}`}>
              <Icon size={17} strokeWidth={active ? 2.5 : 2} />
              <span style={{ flex: 1 }}>{label}</span>
              {active && (
                <motion.div
                  layoutId="sidebar-active-dot"
                  style={{
                    width: 6, height: 6, borderRadius: "50%",
                    background: "var(--blue)", flexShrink: 0,
                  }}
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Divider */}
      <div className="divider" style={{ margin: "16px 0" }} />

      {/* Sign out */}
      <button
        onClick={() => signOut({ callbackUrl: "/login" })}
        className="sidebar-link"
        style={{
          background: "none", border: "none", cursor: "pointer",
          width: "100%", textAlign: "left",
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLButtonElement).style.color = "var(--red)";
          (e.currentTarget as HTMLButtonElement).style.background = "var(--red-light)";
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLButtonElement).style.color = "";
          (e.currentTarget as HTMLButtonElement).style.background = "";
        }}
      >
        <LogOut size={17} />
        Déconnexion
      </button>
    </aside>
  );
}
