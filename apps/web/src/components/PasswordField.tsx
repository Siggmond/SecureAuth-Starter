"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import Link from "next/link";

export function PasswordField({
  value,
  onChange,
  current = false
}: {
  value: string;
  onChange: (value: string) => void;
  current?: boolean;
}) {
  const [shown, setShown] = useState(false);
  return (
    <div className="field">
      <div className="label-row">
        <label htmlFor="password">{current ? "Password" : "New password"}</label>
        {current && <Link href="/forgot-password">Forgot password?</Link>}
      </div>
      <div className="reveal">
        <input
          id="password"
          value={value}
          type={shown ? "text" : "password"}
          required
          minLength={current ? 1 : 12}
          maxLength={128}
          placeholder={current ? "Enter your password" : "Choose a password"}
          autoComplete={current ? "current-password" : "new-password"}
          aria-describedby={current ? undefined : "password-help"}
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          type="button"
          title={shown ? "Hide password" : "Show password"}
          aria-pressed={shown}
          onClick={() => setShown(!shown)}
        >
          {shown ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
      {!current && (
        <small id="password-help">Use 12–128 characters with upper and lowercase letters and a number.</small>
      )}
    </div>
  );
}
