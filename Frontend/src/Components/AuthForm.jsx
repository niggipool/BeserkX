import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function AuthForm({ mode }) {
  const signup = mode === "signup";
  const auth = useAuth();
  const { label } = useTheme();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const update = (e) => setForm((current) => ({ ...current, [e.target.name]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setError("");
    try {
      const result = await (signup ? auth.signup(form) : auth.signin({ email: form.email, password: form.password }));
      if (result.success) navigate("/dashboard");
      else setError(result.message || "Please try again.");
    } catch { setError("Unable to connect. Please try again."); }
    finally { setBusy(false); }
  };
  const input = "w-full rounded-xl border border-zinc-600 bg-[#1a1a22] px-4 py-3 outline-none focus:border-red-600";
  return <main className="relative min-h-screen px-4 py-10 flex items-center justify-center">
    <div className="w-full max-w-sm rounded-2xl border border-red-900/30 bg-[#0b0b0f] p-6 sm:p-8">
      <p className="text-sm font-semibold tracking-wide text-red-700">BerserkX</p>
      <h1 className="mt-2 text-2xl font-bold">{label(signup ? "signUpTitle" : "signInTitle")}</h1>
      <form className="mt-6 space-y-4" onSubmit={submit}>
        {signup && <label className="block text-sm">{label("name")}<input name="name" autoComplete="name" required value={form.name} onChange={update} className={`${input} mt-1`} /></label>}
        <label className="block text-sm">{label(signup ? "signUpEmail" : "email")}<input name="email" type="email" autoComplete="email" required value={form.email} onChange={update} className={`${input} mt-1`} /></label>
        <label className="block text-sm">{label(signup ? "createPassword" : "password")}<span className="relative block mt-1"><input name="password" type={showPassword ? "text" : "password"} autoComplete={signup ? "new-password" : "current-password"} minLength={signup ? 6 : undefined} required value={form.password} onChange={update} className={`${input} pr-12`} /><button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)} className="absolute right-1 top-1/2 -translate-y-1/2 p-3">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></span></label>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button disabled={busy} className="w-full min-h-12 rounded-xl bg-red-900 px-4 py-3 font-semibold disabled:opacity-60">{busy ? "Please wait…" : label(signup ? "signUpAction" : "signInAction")}</button>
      </form>
      <p className="mt-5 text-center text-sm">{signup ? "Already have an account?" : "New here?"} <Link className="font-semibold underline" to={signup ? "/signin" : "/signup"}>{signup ? "Sign in" : "Create an account"}</Link></p>
    </div>
  </main>;
}
