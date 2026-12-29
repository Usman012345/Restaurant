"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, Lock, ShieldAlert } from "lucide-react";
import { loginAdmin } from "./adminApi";

interface AdminLoginProps {
  onSuccess: () => void;
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [adminKey, setAdminKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryAfter, setRetryAfter] = useState<number | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!adminKey.trim()) {
      setError("Please enter your administrator access key.");
      return;
    }

    setLoading(true);
    setError(null);
    setRetryAfter(null);

    try {
      const result = await loginAdmin(adminKey);
      if (result.ok) {
        setAdminKey("");
        onSuccess();
      } else {
        setError(result.error);
        if (typeof result.retryAfterSeconds === "number") {
          setRetryAfter(result.retryAfterSeconds);
        }
      }
    } catch {
      setError("Unable to reach authentication service. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#0D0D0D] px-4 py-12 text-white">
      {/* Subtle radial gold ambience */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(212,150,83,0.12),transparent_55%)]"
      />

      <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#1A1A1A] p-7 shadow-2xl sm:p-9">
        <div className="mb-7 flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#D49653]/40 bg-[#D49653]/10 text-[#D49653]">
            <Lock className="h-5 w-5" />
          </div>
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#D49653]">
            Discreet Portal
          </p>
          <h1 className="font-display mt-2 text-3xl tracking-wide text-white">
            Storefront Admin
          </h1>
          <p className="mt-2 text-sm text-[#AAAAAA]">
            Authenticate with your private control key to manage branding, menus,
            locations, and live operations.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="admin-key-input"
              className="mb-2 block text-xs font-medium uppercase tracking-wider text-[#D6D6D6]"
            >
              Administrator Key
            </label>
            <div className="relative">
              <input
                id="admin-key-input"
                type={showKey ? "text" : "password"}
                value={adminKey}
                onChange={(e) => setAdminKey(e.target.value)}
                autoComplete="current-password"
                placeholder="Enter access key"
                disabled={loading}
                className="w-full rounded-[10px] border border-[#707070]/60 bg-[#0D0D0D] py-3 pl-4 pr-11 text-sm text-white placeholder-[#AAAAAA]/60 transition-colors focus:border-[#D49653] focus:outline-none disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? "Hide access key" : "Show access key"}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#AAAAAA] transition-colors hover:text-white"
              >
                {showKey ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[10px] border border-[#FF4750]/40 bg-[#FF4750]/10 px-3.5 py-3 text-xs text-[#FF4750]"
            >
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-medium">{error}</p>
                {retryAfter !== null ? (
                  <p className="mt-1 text-[#FFA166]">
                    Rate limit active. Retry in approximately {retryAfter}s.
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-[10px] bg-[#D49653] px-4 py-3 text-sm font-semibold text-[#1A1A1A] transition-colors hover:bg-[#EDA85C] active:bg-[#BA8449] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Verifying Credentials..." : "Unlock Control Center"}
          </button>
        </form>

        <div className="mt-6 border-t border-white/10 pt-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D6D6D6] transition-colors hover:text-[#D49653]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to site
          </Link>
        </div>
      </div>
    </div>
  );
}
