import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BizDash — Personal Business Dashboard",
  description:
    "A modern ERP-style business management dashboard to manage products, sales, invoices, expenses, and financial reports.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
