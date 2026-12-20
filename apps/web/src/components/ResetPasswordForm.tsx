"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { apiFetch, ApiError, clearCsrfToken } from "../lib/api";
import { AccessLayout } from "./AccessLayout";
import { PasswordField } from "./PasswordField";

export function ResetPasswordForm() {
  const token = useSearchParams().get("token") || "";
  const [password, setPassword] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy || !token) return;
    setError("");
    setBusy(true);
    try {
      await apiFetch("/api/auth/password-reset/confirm", {
        method: "POST",
        body: JSON.stringify({ token, password })
      });
      clearCsrfToken();
      setPassword("");
      setDone(true);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <AccessLayout>
      <section>
        <h1>{done ? "Password updated" : token ? "Choose a password" : "Missing reset link"}</h1>
        {done ? (
          <p className="notice success" role="status">
            Sign in with your new password.
          </p>
        ) : token ? (
          <form className="form-stack" onSubmit={submit}>
            <PasswordField value={password} onChange={setPassword} />
            {error && (
              <p role="alert" className="notice error">
                {error}
              </p>
            )}
            <button type="submit" className="primary-action" disabled={busy}>
              {busy ? "Saving…" : "Save password"}
              <ArrowRight size={19} />
            </button>
          </form>
        ) : (
          <p className="lead">Open the link in your email or request a new one.</p>
        )}
        {(!token || error) && (
          <Link href="/forgot-password" className="back">
            Request a new link
          </Link>
        )}
        <Link className="back" href="/">
          Back to sign in
        </Link>
      </section>
    </AccessLayout>
  );
}
