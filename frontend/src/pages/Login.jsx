import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, ArrowRight } from "lucide-react";
import AuthLayout, { AuthField } from "../components/AuthLayout.jsx";
import { getUser, saveUser, nameFromEmail } from "../utils/auth.js";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  function validate() {
    const e = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) e.email = "Enter a valid email address.";
    if (!password) e.password = "Enter your password.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError("");
    if (!validate()) return;

    setLoading(true);
    try {
      // TODO: send { email, password } to the backend login API
      // once the backend team shares the address and response format.
      // The password is never stored in the browser.
      await new Promise((resolve) => setTimeout(resolve, 600));

      const cleanEmail = email.trim();
      const existing = getUser();
      const name =
        existing && existing.email.toLowerCase() === cleanEmail.toLowerCase()
          ? existing.name
          : nameFromEmail(cleanEmail);

      saveUser({ name, email: cleanEmail });
      navigate("/dashboard");
    } catch {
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
      <form onSubmit={handleSubmit} noValidate autoComplete="off">
        <AuthField
          label="Email"
          icon={Mail}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="off"
          error={errors.email}
        />
        <AuthField
          label="Password"
          icon={Lock}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Your password"
          autoComplete="new-password"
          error={errors.password}
        />

        {serverError && (
          <p className="mb-3 text-sm text-red-400">{serverError}</p>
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
