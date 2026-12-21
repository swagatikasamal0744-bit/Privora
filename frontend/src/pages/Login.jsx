
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Mail, Lock, ArrowRight } from "lucide-react";
import AuthLayout, { AuthField } from "../components/AuthLayout.jsx";

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem("privora-users") || "[]");
  } catch {
    return [];
  }
}

function fromHex(hex) {
  return new Uint8Array(
    hex.match(/.{1,2}/g).map((byte) => parseInt(byte, 16))
  );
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

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState(location.state?.email || "");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState(
    location.state?.message || ""
  );
  const [loading, setLoading] = useState(false);

  function validate() {
    const e = {};

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      e.email = "Enter a valid email address.";
    }

    if (!password) {
      e.password = "Enter your password.";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setServerError("");
    setSuccessMessage("");

    if (!validate()) return;

    setLoading(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();
      const users = getUsers();

      const existingUser = users.find(
        (user) => user.email === normalizedEmail
      );

      if (!existingUser) {
        setServerError(
          "Account not found. Please sign up first."
        );
        return;
      }

      const salt = fromHex(existingUser.salt);
      const enteredPasswordHash = await hashPassword(password, salt);

      if (enteredPasswordHash !== existingUser.passwordHash) {
        setServerError("Incorrect password. Please try again.");
        return;
      }

      const sessionUser = {
        id: existingUser.id,
        name: existingUser.name,
        email: existingUser.email,
      };

      localStorage.setItem(
        "privora-current-user",
        JSON.stringify(sessionUser)
      );

      navigate("/dashboard");
    } catch (error) {
      console.error("Login error:", error);
      setServerError("Could not log in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to continue protecting your documents."
      footer={
        <>
          New to Privora?{" "}
          <Link to="/signup" className="text-[#E8C65A] hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        {successMessage && (
          <p className="mb-4 text-sm text-green-400">
            {successMessage}
          </p>
        )}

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
          placeholder="Your password"
          autoComplete="current-password"
          error={errors.password}
        />

        {serverError && (
          <p className="mb-3 text-sm text-red-400">
            {serverError}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#D4AF37] py-3 text-sm font-semibold text-black transition hover:bg-[#E8C65A] disabled:opacity-60"
        >
          {loading ? "Logging in..." : "Log in"}
          {!loading && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>
    </AuthLayout>
  );
}

export default Login;
