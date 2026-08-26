"use client";

import { FormEvent, useEffect, useState } from "react";
import { CheckCircle2, LockKeyhole, UserPlus, LogIn } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "./AppProvider";

export default function AuthPage({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const { user, login, register } = useApp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState(mode === "login" ? "demo@example.com" : "");
  const [password, setPassword] = useState(mode === "login" ? "demo123" : "");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) router.replace("/");
  }, [user, router]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const result = mode === "login"
      ? login(email, password)
      : register(name, email, password);

    if (!result.ok) {
      setError(result.message || "Something went wrong.");
      return;
    }
    router.replace("/");
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-slate-100 px-4 py-10">
      <div className="mx-auto grid min-h-[80vh] max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl lg:grid-cols-2">
        <section className="hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="mb-10 flex items-center gap-3">
              <div className="rounded-xl bg-indigo-600 p-2"><CheckCircle2 /></div>
              <span className="text-xl font-bold">SmartTask</span>
            </div>
            <h1 className="text-4xl font-bold leading-tight">Plan work.<br />Collaborate.<br />Finish faster.</h1>
            <p className="mt-5 max-w-md text-slate-300">A complete Phase 1 project management dashboard for student teams and small remote teams.</p>
          </div>
          <div className="text-sm text-slate-400">Phase 1 • Project Workspace & Task Management</div>
        </section>

        <section className="p-6 sm:p-10">
          <div className="mx-auto max-w-md">
            <div className="mb-8 lg:hidden">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-indigo-600 p-2 text-white"><CheckCircle2 /></div>
                <span className="text-xl font-bold">SmartTask</span>
              </div>
            </div>

            <div className="mb-8">
              <p className="text-sm font-semibold text-indigo-600">{mode === "login" ? "WELCOME BACK" : "GET STARTED"}</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">{mode === "login" ? "Sign in to your workspace" : "Create your account"}</h2>
              <p className="mt-2 text-slate-500">{mode === "login" ? "Use the demo account or your registered account." : "Start managing your projects and tasks."}</p>
            </div>

            <form onSubmit={submit} className="space-y-4">
              {mode === "register" && (
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">Full name</span>
                  <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
                </label>
              )}
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">Email</span>
                <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">Password</span>
                <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
              </label>

              {error && <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div>}

              <button className="btn-primary flex w-full items-center justify-center gap-2" type="submit">
                {mode === "login" ? <LockKeyhole size={18} /> : <UserPlus size={18} />}
                {mode === "login" ? "Sign In" : "Create Account"}
              </button>
            </form>

            {mode === "login" && (
              <div className="mt-5 rounded-xl bg-indigo-50 p-4 text-sm text-indigo-800">
                <strong>Demo login:</strong> demo@example.com / demo123
              </div>
            )}

            <p className="mt-6 text-center text-sm text-slate-500">
              {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
              <Link className="font-semibold text-indigo-600 hover:underline" href={mode === "login" ? "/register" : "/login"}>
                {mode === "login" ? "Register" : "Sign in"}
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
