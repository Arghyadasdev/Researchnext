"use client";

import { useActionState, useState } from "react";
import { AlertTriangle, ArrowRight, Eye, EyeOff, KeyRound, Lock, Mail } from "lucide-react";
import { loginAction } from "@/app/admin/actions";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, null);
  const [showPassword, setShowPassword] = useState(false);
  const needsCode = Boolean(state?.requires2fa);

  return (
    <form action={formAction} className="login-form">
      {state?.error ? (
        <div className="login-error" role="alert">
          <AlertTriangle size={17} aria-hidden="true" />
          <p>{state.error}</p>
        </div>
      ) : null}

      {needsCode ? (
        <div className="login-2fa" role="group" aria-label="Two-factor verification">
          <div className="login-2fa-head">
            <span className="login-2fa-icon" aria-hidden="true"><KeyRound size={16} /></span>
            <div>
              <strong>Two-factor verification</strong>
              <p>Enter the current 6-digit code from your authenticator app. Your email and password stay filled in below.</p>
            </div>
          </div>
          <div className="afield">
            <label className="alabel" htmlFor="login-code">Authenticator code</label>
            <input
              id="login-code"
              name="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              maxLength={6}
              placeholder="000000"
              className="login-code-input"
              autoFocus
            />
          </div>
        </div>
      ) : null}

      <div className="afield">
        <label className="alabel" htmlFor="login-email">Email address</label>
        <div className="login-input-wrap">
          <Mail size={16} aria-hidden="true" />
          <input
            id="login-email"
            name="email"
            type="email"
            required
            autoComplete="username"
            placeholder="you@researchnest.co.in"
            autoFocus={!needsCode}
          />
        </div>
      </div>

      <div className="afield">
        <label className="alabel" htmlFor="login-password">Password</label>
        <div className="login-input-wrap">
          <Lock size={16} aria-hidden="true" />
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            placeholder="Enter your password"
          />
          <button
            type="button"
            className="login-eye"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            title={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <button type="submit" className="btn btn-primary btn-lg login-submit" disabled={pending}>
        {pending ? (
          <>
            <span className="btn-spinner" aria-hidden="true" /> Signing in…
          </>
        ) : (
          <>
            {needsCode ? "Verify and sign in" : "Sign in to workspace"} <ArrowRight size={17} aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}
