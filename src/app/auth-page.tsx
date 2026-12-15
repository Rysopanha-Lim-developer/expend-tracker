"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type AuthMode = "login" | "register";

function authErrorMessage(result: { error?: string; retryAfterSeconds?: number }): string {
  switch (result.error) {
    case "account_already_exists":
      return "An account with that username or email already exists.";
    case "invalid_credentials":
      return "Email or password is incorrect.";
    case "too_many_attempts": {
      const minutes = Math.max(1, Math.ceil((result.retryAfterSeconds ?? 900) / 60));
      return `Too many attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`;
    }
    default:
      return "Please check the information and try again.";
  }
}

export default function AuthPage({ mode, justRegistered = false }: { mode: AuthMode; justRegistered?: boolean }) {
  const isLogin = mode === "login";
  const router = useRouter();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const notice = isLogin && justRegistered
    ? "Account created. Sign in with your email and six-digit password."
    : "";

  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    if (!isLogin && password !== form.get("confirm-password")) {
      setError("The passwords do not match.");
      setSubmitting(false);
      return;
    }
    const body = isLogin
      ? { email: form.get("email"), password }
      : { username: form.get("username"), email: form.get("email"), password };
    try {
      const response = await fetch(`/api/auth/${isLogin ? "login" : "register"}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(authErrorMessage(result));
        return;
      }
      if (isLogin) {
        try {
          localStorage.setItem("moneyguard.active-user", result.id);
        } catch { /* The authenticated session still works if storage is unavailable. */ }
        const requested = new URLSearchParams(window.location.search).get("next");
        const next = requested?.startsWith("/") && !requested.startsWith("//") ? requested : "/analyze";
        router.push(next);
      }
      else router.push("/login?registered=1");
    } catch {
      setError("Could not connect. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <Link className="brand auth-brand" href="/" aria-label="MoneyGuard home">
        <span className="brand-mark"><span>+</span></span>
        <span>MoneyGuard</span>
      </Link>

      <section className="surface auth-card" aria-labelledby="auth-title">
        <div className="auth-heading">
          <p className="eyebrow">YOUR MONEY, IN FOCUS</p>
          <h1 id="auth-title">
            {isLogin ? "Welcome back" : "Create your account"}
            <span className="lime">.</span>
          </h1>
          <p>
            {isLogin
              ? "Sign in to continue keeping your spending clear."
              : "Set up your personal space to keep every expense in view."}
          </p>
        </div>

        {notice && <p role="status">{notice}</p>}
        {/* method="post" keeps credentials out of the URL if JavaScript has not loaded. */}
        <form className="auth-form" method="post" onSubmit={submitAuth}>
          {!isLogin && (
            <label className="auth-field" htmlFor="username">
              Username
              <input
                id="username"
                type="text"
                name="username"
                placeholder="lowercase, numbers, underscore"
                autoComplete="username"
                minLength={3}
                maxLength={20}
                pattern="[A-Za-z0-9_]{3,20}"
                required
              />
            </label>
          )}
          <label className="auth-field" htmlFor="email">
            Email address
            <input
              id="email"
              type="email"
              name="email"
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </label>
          <label className="auth-field" htmlFor="password">
            Password
            <input
              id="password"
              type="password"
              name="password"
              placeholder={isLogin ? "Enter your six-digit password" : "Choose a six-digit password"}
              autoComplete={isLogin ? "current-password" : "new-password"}
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              required
            />
          </label>
          {!isLogin && (
            <label className="auth-field" htmlFor="confirm-password">
              Confirm password
              <input
                id="confirm-password"
                type="password"
                name="confirm-password"
                placeholder="Enter your password again"
                autoComplete="new-password"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
              />
            </label>
          )}

          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="primary-button auth-submit" type="submit" disabled={submitting}>
            {submitting ? "Please wait…" : isLogin ? "Sign in" : "Create account"}
          </button>
        </form>

        <p className="auth-switch">
          {isLogin ? "New to MoneyGuard?" : "Already have an account?"}{" "}
          <Link href={isLogin ? "/register" : "/login"}>
            {isLogin ? "Create an account" : "Sign in"}
          </Link>
        </p>
      </section>

    </main>
  );
}
