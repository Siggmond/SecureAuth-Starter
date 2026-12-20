"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { apiFetch } from "../lib/api";
import { AccessLayout } from "./AccessLayout";
import { SendLink } from "./SendLink";

export function VerifyEmailView() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  return <Verification key={token} token={token} />;
}

function Verification({ token }: { token: string }) {
  const [status, setStatus] = useState<"loading" | "success" | "error">(token ? "loading" : "error");
  const started = useRef(false);

  useEffect(() => {
    // The link is single-use. React can replay effects in development.
    if (!token || started.current) return;
    started.current = true;

    void apiFetch("/api/auth/email-verification/confirm", {
      method: "POST",
      body: JSON.stringify({ token })
    })
      .then(() => setStatus("success"))
      .catch(() => setStatus("error"));
  }, [token]);

  return (
    <AccessLayout>
      <section>
        <h1 aria-live="polite">
          {status === "loading"
            ? "Verifying email"
            : status === "success"
              ? "Email verified"
              : "Verification failed"}
        </h1>
        {status === "success" && <p className="lead">You can now sign in to your account.</p>}
        {status === "error" && (
          <>
            <p className="lead">Check the link in your email or request a new one.</p>
            <SendLink verify />
          </>
        )}
        <Link className="back" href="/">
          Back to sign in
        </Link>
      </section>
    </AccessLayout>
  );
}
