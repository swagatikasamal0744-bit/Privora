import { useId, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ShieldCheck, Eye, EyeOff } from "lucide-react";

const autofillFix = `
.auth-input:-webkit-autofill,
.auth-input:-webkit-autofill:hover,
.auth-input:-webkit-autofill:focus {
    -webkit-box-shadow: 0 0 0 1000px #0c0c0c inset !important;
    box-shadow: 0 0 0 1000px #0c0c0c inset !important;
    -webkit-text-fill-color: #F5F5F5 !important;
    caret-color: #F5F5F5;
    transition: background-color 9999s ease-out 0s;
}
`;

export function AuthField({
  label,
  icon: Icon,
  type = "text",
  value,
  onChange,
  placeholder,
  error,
  autoComplete,
}) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1.5 block text-sm text-[#F5F5F5]/80">
        {label}
      </label>

      <div
        className={`flex items-center gap-3 rounded-xl border bg-black/40 px-4 transition focus-within:border-[#D4AF37] ${
          error ? "border-red-500/70" : "border-white/10"
        }`}
      >
        {Icon && <Icon className="h-4 w-4 shrink-0 text-[#E8C65A]/80" />}

        <input
          id={id}
          type={isPassword && show ? "text" : type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="auth-input w-full bg-transparent py-3 text-sm text-[#F5F5F5] placeholder-white/30 outline-none"
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShow(!show)}
            aria-label={show ? "Hide password" : "Show password"}
            className="text-white/40 transition hover:text-[#E8C65A]"
          >
            {show ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#080808] text-[#F5F5F5] selection:bg-[#D4AF37]/30">
      <style>{autofillFix}</style>

      {/* Same background image as the landing page */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: "url('/images/landing.png')",
            backgroundSize: "cover",
            backgroundPosition: "center center",
            backgroundRepeat: "no-repeat",
          }}
        />
        <div className="absolute inset-0 bg-black/65" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-[#080808]/60" />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 py-10">
        <Link to="/" className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4AF37]/50 bg-black/50">
            <ShieldCheck className="h-6 w-6 text-[#E8C65A]" />
          </div>
          <span className="text-2xl font-semibold tracking-wide text-[#F5F5F5]">
            Privora
          </span>
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md rounded-2xl border border-white/10 bg-black/55 p-8 shadow-[0_0_60px_rgba(212,175,55,0.08)] backdrop-blur-md"
        >
          <h1 className="text-2xl font-semibold text-[#F5F5F5]">{title}</h1>
          <p className="mb-6 mt-1 text-sm text-white/60">{subtitle}</p>
          {children}
        </motion.div>

        <p className="mt-6 text-sm text-white/60">{footer}</p>
      </div>
    </main>
  );
}
