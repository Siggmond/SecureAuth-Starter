"use client";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AccessLayout } from "./AccessLayout";
import { SendLink } from "./SendLink";

export function ForgotPasswordForm() {
  return (
    <AccessLayout>
      <section>
        <Link className="back" href="/">
          <ArrowLeft size={16} />
          Back to sign in
        </Link>
        <h1>Reset password</h1>
        <p className="lead">Enter your account email to request a reset link.</p>
        <SendLink />
      </section>
    </AccessLayout>
  );
}
