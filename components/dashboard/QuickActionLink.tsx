"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ReactNode } from "react";

interface QuickActionLinkProps {
  href: string;
  label: string;
  icon: ReactNode;
  color: string;
}

export default function QuickActionLink({ href, label, icon, color }: QuickActionLinkProps) {
  return (
    <Link href={href} style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "11px 14px", borderRadius: 10,
      background: "var(--bg-subtle)", border: "1px solid var(--border)",
      textDecoration: "none", transition: "all 0.15s ease",
      color: "var(--text-primary)", fontSize: 13.5, fontWeight: 500,
    }}
      onMouseEnter={e => { 
        (e.currentTarget as HTMLAnchorElement).style.borderColor = color; 
        (e.currentTarget as HTMLAnchorElement).style.background = "white"; 
      }}
      onMouseLeave={e => { 
        (e.currentTarget as HTMLAnchorElement).style.borderColor = "var(--border)"; 
        (e.currentTarget as HTMLAnchorElement).style.background = "var(--bg-subtle)"; 
      }}
    >
      <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ color, width: 28, height: 28, borderRadius: 8, background: "white", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          {icon}
        </span>
        {label}
      </span>
      <ArrowRight size={14} style={{ color: "var(--text-muted)" }} />
    </Link>
  );
}
