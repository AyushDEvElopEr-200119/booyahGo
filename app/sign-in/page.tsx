"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AuthShell from "@/components/AuthShell";
import { LockIcon, UserIcon } from "@/components/Icons";
import { signIn } from "@/lib/account";

export default function SignInPage() {
  const router = useRouter();
  const [step, setStep] = useState<"user" | "pass">("user");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (step === "user") {
      if (!username.trim()) return setError("Enter your username");
      setError("");
      setStep("pass");
    } else {
      if (!password) return setError("Enter your password");
      signIn(username);
      router.push("/dashboard"); // UI only – no real authentication
    }
  }

  return (
    <AuthShell>
      <p className="eyebrow">Welcome back</p>
      <h1 style={{ marginTop: 6 }}>Sign in to your partner hub</h1>
      <p className="sub">Pick up right where you left off with your property, bookings and payouts.</p>

      <form onSubmit={submit} noValidate>
        {step === "user" ? (
          <div className="field">
            <label htmlFor="username">Username</label>
            <div className="input-icon">
              <UserIcon size={18} />
              <input
                id="username" autoFocus
                className={`input ${error ? "input-error" : ""}`}
                placeholder="Your email or login name"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setError(""); }}
              />
            </div>
            {error && <span className="error-text">{error}</span>}
          </div>
        ) : (
          <>
            <div className="who">
              <span className="av">{username.slice(0, 1)}</span>
              <b>{username}</b>
              <button type="button" className="link-btn" onClick={() => { setStep("user"); setError(""); }}>Change</button>
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <div className="input-icon">
                <LockIcon size={18} />
                <input
                  id="password" type="password" autoFocus
                  className={`input ${error ? "input-error" : ""}`}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                />
              </div>
              {error && <span className="error-text">{error}</span>}
            </div>
          </>
        )}
        <button className="btn btn-primary btn-block" type="submit">{step === "user" ? "Next" : "Sign in"}</button>
      </form>

      <p style={{ textAlign: "center", marginTop: 18 }}>
        <Link href="/sign-in/help">Having trouble signing in?</Link>
      </p>

      <div className="divider">New to BooyahGo?</div>
      <Link href="/sign-up" className="btn btn-ghost btn-block">Create your partner account</Link>
      <p className="hint" style={{ textAlign: "center", marginTop: 16 }}>
        Questions about your property? Visit <a href="#">Partner Help</a>.
      </p>
    </AuthShell>
  );
}
