import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "SecureAuth",
  description: "Sign in, verify your email and manage your account.",
  referrer: "no-referrer"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="masthead">
          <Link className="brand" href="/" aria-label="SecureAuth home">
            <svg viewBox="0 0 40 40" width="36" height="36" aria-hidden="true">
              <path
                fill="currentColor"
                fillRule="evenodd"
                d="M0 0H40V40H0Z M20 8a8 8 0 0 0-4.2 14.8L12 32h16l-3.8-9.2A8 8 0 0 0 20 8Z"
              />
            </svg>
            SecureAuth
          </Link>
          {(process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_DEV_MAILBOX === "true") && (
            <Link className="mail-link" href="/dev-mailbox">
              <Mail size={17} />
              Dev mailbox
            </Link>
          )}
        </header>
        {children}
      </body>
    </html>
  );
}
