
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Lock, ArrowRight } from "lucide-react";
import AuthLayout, { AuthField } from "../components/AuthLayout.jsx";

const strengthLabels = ["Too weak", "Weak", "Okay", "Good", "Strong"];

function strengthOf(password) {
  return [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;
}

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem("privora-users") || "[]");
  } catch {
    return [];
  }
}

function toHex(bytes) {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function hashPassword(password, salt) {
  const encoder = new TextEncoder();

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt,
      iterations: 150000,
      hash: "SHA-256",
    },
    key,
    256
  );

  return toHex(new Uint8Array(bits));
}

function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const strength = strengthOf(password);

  function validate() {
    const e = {};

    if (!name.trim()) e.name = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      e.email = "Enter a valid email address.";
    }
    if (password.length < 8) {
      e.password = "Use at least 8 characters.";
    }
    if (confirm !== password) {
      e.confirm = "Passwords do not match.";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError("");

    if (!validate()) return;

    setLoading(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();
      const users = getUsers();

      const existingUser = users.find(
        (user) => user.email === normalizedEmail
      );

      if (existingUser) {
        setServerError(
          "An account with this email already exists. Please log in."
        );
        return;
      }

      const salt = crypto.getRandomValues(new Uint8Array(16));
      const passwordHash = await hashPassword(password, salt);

      const newUser = {
        id: crypto.randomUUID(),
        name: name.trim(),
        email: normalizedEmail,
        salt: toHex(salt),
        passwordHash,
        createdAt: new Date().toISOString(),
      };

      users.push(newUser);

      localStorage.setItem("privora-users", JSON.stringify(users));

      navigate("/login", {
        state: {
          message: "Account created successfully! Please log in.",
          email: normalizedEmail,
        },
      });
    } catch (error) {
      console.error("Signup error:", error);
      setServerError("Could not create your account. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start protecting sensitive information with Privora."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="text-[#E8C65A] hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        <AuthField
          label="Full name"
          icon={User}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          autoComplete="name"
          error={errors.name}
        />

        <AuthField
          label="Email"
          icon={Mail}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email}
        />

        <AuthField
          label="Password"
          icon={Lock}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 8 characters"
          autoComplete="new-password"
          error={errors.password}
        />

        {password && (
          <div className="-mt-2 mb-4">
            <div className="flex gap-1">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className={`h-1 flex-1 rounded-full ${i <= strength ? "bg-[#D4AF37]" : "bg-white/10"
                    }`}
                />
              ))}
            </div>
            <p className="mt-1 text-xs text-white/50">
              {strengthLabels[strength]}
            </p>
          </div>
        )}

        <AuthField
          label="Confirm password"
          icon={Lock}
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder="Type it again"
          autoComplete="new-password"
          error={errors.confirm}
        />

        {serverError && (
          <p className="mb-3 text-sm text-red-400">{serverError}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#D4AF37] py-3 text-sm font-semibold text-black transition hover:bg-[#E8C65A] disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Sign up"}
          {!loading && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>
    </AuthLayout>
  );
}

export default Signup;
