"use client";

import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { apiFetch, ApiError, rememberCsrfToken } from "../lib/api";
import { PasswordField } from "./PasswordField";
import { SendLink } from "./SendLink";

export function AuthPanel() {
  const router = useRouter();
  const [register, setRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [resend, setResend] = useState(false);

  function switchMode(next: boolean) {
    if (busy || next === register) return;
    setRegister(next);
    setPassword("");
    setStatus("");
    setError("");
    setResend(false);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      if (!register) {
        const response = await apiFetch<{ csrfToken: string }>("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password })
        });
        rememberCsrfToken(response.csrfToken);
        router.push("/dashboard");
        return;
      }
      const response = await apiFetch<{ message: string }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ email, name, password })
      });
      setStatus(response.message);
      setPassword("");
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-panel" aria-label="Authentication">
      <div className="segmented" role="tablist" aria-label="Authentication mode">
        {["Sign in", "Register"].map((label, i) => (
          <button
            type="button"
            key={label}
            role="tab"
            id={"tab-" + i}
            aria-selected={register === Boolean(i)}
            aria-controls="entry-panel"
            tabIndex={register === Boolean(i) ? 0 : -1}
            disabled={busy}
            onClick={() => switchMode(Boolean(i))}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                e.preventDefault();
                switchMode(!register);
                document.getElementById("tab-" + (1 - i))?.focus();
              }
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="entry-panel" aria-labelledby={register ? "tab-1" : "tab-0"}>
        <h1>{status ? "Check your inbox" : register ? "Create account" : "Welcome back"}</h1>
        {status ? (
          <>
            <p role="status" className="notice success">
              {status}
            </p>
            <SendLink verify address={email} />
            <button className="primary-action" onClick={() => switchMode(false)}>
              Back to sign in <ArrowRight size={19} />
            </button>
          </>
        ) : (
          <>
            <p className="lead">
              {register
                ? "Use an email you can access to verify your account."
                : "Sign in to your SecureAuth account."}
            </p>
            <form onSubmit={submit} className="form-stack">
              {register && (
                <label>
                  Name
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    placeholder="Full name"
                    maxLength={80}
                    required
                  />
                </label>
              )}
              <label>
                Email
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  placeholder="name@example.com"
                  autoComplete="email"
                  maxLength={254}
                  required
                />
              </label>
              <PasswordField
                key={String(register)}
                current={!register}
                value={password}
                onChange={setPassword}
              />
              {error && (
                <p role="alert" className="notice error">
                  {error}
                </p>
              )}
              <button className="primary-action" type="submit" disabled={busy}>
                {busy ? "Please wait…" : register ? "Register" : "Sign in"}
                <ArrowRight size={19} />
              </button>
            </form>
            {!register && (
              <div className="resend">
                <button
                  type="button"
                  className="text-action"
                  aria-expanded={resend}
                  onClick={() => setResend(!resend)}
                >
                  {resend ? "Cancel" : "Didn’t get a verification email?"}
                </button>
                {resend && <SendLink verify />}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
