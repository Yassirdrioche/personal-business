import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login — BizDash",
  description: "Sign in to your BizDash business dashboard",
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
