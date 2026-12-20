"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { ApiError, apiFetch } from "../lib/api";

export function SendLink({ verify = false, address }: { verify?: boolean; address?: string }) {
  const [email, setEmail] = useState(address ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const result = await apiFetch<{ message: string }>(
        verify ? "/api/auth/email-verification/request" : "/api/auth/password-reset/request",
        {
          method: "POST",
          body: JSON.stringify({ email: address ?? email })
        }
      );
      setMessage(result.message);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not send the request. Check your connection and try again."
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="form-stack" onSubmit={send}>
      {!address && (
        <label>
          Email
          <input
            type="email"
            required
            autoComplete="email"
            maxLength={254}
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
      )}
      {message && (
        <p role="status" className="notice success">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="notice error">
          {error}
        </p>
      )}
      <button className={address ? "text-action" : "primary-action"} disabled={busy} type="submit">
        {busy ? "Sending…" : verify ? "Resend verification email" : "Send reset link"}
        {!address && <ArrowRight size={18} />}
      </button>
    </form>
  );
}
