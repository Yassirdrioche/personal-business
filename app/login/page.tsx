"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginInput } from "@/lib/validations";
import { Eye, EyeOff, BarChart2, Loader2, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginInput) => {
    setLoading(true);
    setError("");
    const res = await signIn("credentials", {
      email: data.email,
      password: data.password,
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      setError("Invalid email or password. Please try again.");
    } else {
      router.push("/dashboard");
      router.refresh();
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "var(--bg)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 20,
    }}>
      {/* Subtle background pattern */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none",
        backgroundImage: `radial-gradient(circle at 1px 1px, #E5E7EB 1px, transparent 0)`,
        backgroundSize: "32px 32px",
        opacity: 0.5,
      }} />

      <div style={{ width: "100%", maxWidth: 400, position: "relative" }}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          {/* Logo */}
          <div style={{ textAlign: "center", marginBottom: 36 }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 10,
              marginBottom: 8,
            }}>
              <div style={{
                width: 40, height: 40, borderRadius: 12,
                background: "var(--blue)",
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "var(--shadow-blue)",
              }}>
                <BarChart2 size={20} color="white" strokeWidth={2.5} />
              </div>
              <span style={{ fontSize: 22, fontWeight: 800, color: "var(--text-primary)", letterSpacing: "-0.5px" }}>
                BizDash
              </span>
            </div>
            <p style={{ fontSize: 14, color: "var(--text-secondary)", marginTop: 6 }}>
              Sign in to your business dashboard
            </p>
          </div>

          {/* Card */}
          <div className="card" style={{ padding: 32 }}>
            <form onSubmit={handleSubmit(onSubmit)} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {/* Error */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{
                    background: "var(--red-light)", border: "1px solid var(--red-subtle)",
                    borderRadius: 8, padding: "12px 14px",
                    color: "#DC2626", fontSize: 13.5,
                  }}
                >
                  {error}
                </motion.div>
              )}

              {/* Email */}
              <div>
                <label style={{ display: "block", fontSize: 13.5, fontWeight: 500, color: "var(--text-primary)", marginBottom: 7 }}>
                  Email address
                </label>
                <input
                  {...register("email")}
                  type="email"
                  placeholder="you@company.com"
                  className={`input ${errors.email ? "error" : ""}`}
                  autoComplete="email"
                  autoFocus
                />
                {errors.email && (
                  <p style={{ color: "var(--red)", fontSize: 12, marginTop: 5 }}>{errors.email.message}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <label style={{ display: "block", fontSize: 13.5, fontWeight: 500, color: "var(--text-primary)", marginBottom: 7 }}>
                  Password
                </label>
                <div style={{ position: "relative" }}>
                  <input
                    {...register("password")}
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    className={`input ${errors.password ? "error" : ""}`}
                    style={{ paddingRight: 42 }}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
                      background: "none", border: "none", cursor: "pointer",
                      color: "var(--text-muted)", padding: 0,
                    }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && (
                  <p style={{ color: "var(--red)", fontSize: 12, marginTop: 5 }}>{errors.password.message}</p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{ width: "100%", marginTop: 4, padding: "11px 16px", fontSize: 14.5 }}
              >
                {loading ? (
                  <Loader2 size={16} className="spin" />
                ) : (
                  <>Sign In <ArrowRight size={15} /></>
                )}
              </button>
            </form>
          </div>

          <p style={{ textAlign: "center", color: "var(--text-muted)", fontSize: 12.5, marginTop: 24 }}>
            BizDash Business Dashboard © {new Date().getFullYear()}
          </p>
        </motion.div>
      </div>
    </div>
  );
}
