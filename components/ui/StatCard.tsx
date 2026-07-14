"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  change?: number;
  icon: ReactNode;
  accentClass: string;
  index?: number;
}

export default function StatCard({ label, value, change, icon, accentClass, index = 0 }: StatCardProps) {
  const isPositive = change !== undefined && change >= 0;
  const isNeutral = change === undefined || change === 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.07, ease: "easeOut" }}
      className="card card-hover"
      style={{ padding: "24px" }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <p style={{ fontSize: 12.5, fontWeight: 500, color: "var(--text-secondary)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>
            {label}
          </p>
          <p style={{ fontSize: 26, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.5px" }}>
            {value}
          </p>
        </div>
        <div
          className={accentClass}
          style={{ width: 42, height: 42, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}
        >
          {icon}
        </div>
      </div>
      {change !== undefined && (
        <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 12 }}>
          <span style={{
            display: "inline-flex", alignItems: "center", gap: 3,
            fontSize: 12.5, fontWeight: 500,
            color: isNeutral ? "var(--text-muted)" : isPositive ? "#16A34A" : "#DC2626",
          }}>
            {isNeutral ? <Minus size={13} /> : isPositive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
            {Math.abs(change).toFixed(1)}%
          </span>
          <span style={{ fontSize: 12, color: "var(--text-muted)" }}>vs last month</span>
        </div>
      )}
    </motion.div>
  );
}
