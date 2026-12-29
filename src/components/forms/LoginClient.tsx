"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Loader2,
  LogOut,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { LOCATION_SLUGS, TEMPLATE_CONFIG } from "@/config/site.config";
import { DEFAULT_SITE_CONFIG } from "@/data/default-config";
import { useSite } from "@/components/providers/SiteProvider";
import { formatPhoneInput, formatPkr, isValidPhone, normalizePhone } from "@/lib/format";
import type {
  BrandConfig,
  LocationConfig,
  LocationSlug,
  LoyaltyAccount,
  SettingsConfig,
} from "@/types/site";

interface LoginClientProps {
  brand?: BrandConfig;
  settings?: SettingsConfig;
  locations?: Record<LocationSlug, LocationConfig>;
}

export function LoginClient({
  brand = DEFAULT_SITE_CONFIG.brand,
  settings = DEFAULT_SITE_CONFIG.settings,
  locations = DEFAULT_SITE_CONFIG.locations,
}: LoginClientProps) {
  const { refreshUser } = useSite();
  const [step, setStep] = useState<"phone" | "code" | "signed_in">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [account, setAccount] = useState<LoyaltyAccount | null>(null);

  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function checkSession() {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (!cancelled && res.ok) {
          const data = await res.json().catch(() => null);
          if (data?.authenticated && data?.account) {
            setAccount(data.account);
            setStep("signed_in");
          }
        }
      } catch {
        // Session endpoint optional or offline
      } finally {
        if (!cancelled) setCheckingSession(false);
      }
    }
    checkSession();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);
    if (!isValidPhone(phone)) {
      setError(
        `Please enter a valid mobile number (e.g. ${TEMPLATE_CONFIG.regional.phonePlaceholder}).`
      );
      return;
    }
    const normalizedDigits = normalizePhone(phone).replace(/\D/g, "");

    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: phone.trim(),
          digits: normalizedDigits,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Unable to send verification code. Please try again.");
        return;
      }
      setStatusMessage(
        data?.message || `Verification code sent to ${phone}.`
      );
      setStep("code");
    } catch {
      setError("Network error while sending verification code.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const cleanedCode = code.replace(/\D/g, "");
    if (cleanedCode.length !== 6) {
      setError("Please enter the 6-digit verification code.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: phone.trim(),
          code: cleanedCode,
          name: nameInput.trim() || undefined,
          email: emailInput.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Invalid verification code. Please try again.");
        return;
      }

      const verifiedAccount: LoyaltyAccount = data?.account ?? {
        id: "member-session",
        phone: phone.trim(),
        name: nameInput.trim() || `${brand.name} Guest`,
        email: emailInput.trim() || undefined,
        pointsBalance: data?.pointsBalance ?? 250,
        lifetimePoints: data?.lifetimePoints ?? 250,
        transactions: data?.transactions ?? [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setAccount(verifiedAccount);
      setStep("signed_in");
      await refreshUser();
    } catch {
      setError("Network error while verifying code.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    setLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    } finally {
      setAccount(null);
      setCode("");
      setStatusMessage(null);
      setError(null);
      setStep("phone");
      await refreshUser().catch(() => {});
      setLoading(false);
    }
  }

  if (checkingSession) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-10 text-center">
        <Loader2 className="mx-auto h-7 w-7 animate-spin text-mercury-ui-brand-primary" />
        <p className="mt-3 text-sm text-mercury-ui-text-secondary">
          Checking your {brand.name} Rewards session...
        </p>
      </div>
    );
  }

  if (step === "signed_in" && account) {
    const locationList = LOCATION_SLUGS.map((slug) => locations[slug]);
    const branchNamesJoined = locationList.map((loc) => loc.shortName).join(" or ");
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        {/* Metallic Rewards Card */}
        <div className="relative overflow-hidden rounded-3xl border border-mercury-ui-brand-primary/50 bg-gradient-to-br from-[#231B12] via-mercury-ui-tertiary to-mercury-ui-primary p-7 sm:p-9 shadow-2xl">
          <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-mercury-ui-brand-primary/15 blur-3xl" />

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-mercury-ui-brand-primary/40 bg-mercury-ui-brand-primary/15 text-mercury-ui-brand-primary">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-mercury-ui-brand-primary">
                  {brand.name} Rewards
                </p>
                <h2 className="font-display text-2xl sm:text-3xl text-white">
                  {account.name || "Valued Member"}
                </h2>
                <p className="text-xs text-mercury-ui-text-placeholder">{account.phone}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-4 py-2 text-xs font-medium text-mercury-ui-text-secondary transition hover:border-mercury-ui-danger/60 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-mercury-ui-brand-primary/30 bg-black/40 p-4">
              <p className="text-xs uppercase tracking-wider text-mercury-ui-text-placeholder">
                Active Points Balance
              </p>
              <p className="mt-1 font-display text-4xl text-mercury-ui-brand-primary">
                {account.pointsBalance.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-mercury-ui-text-secondary">
                ≈ {formatPkr(account.pointsBalance)} reward value
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
              <p className="text-xs uppercase tracking-wider text-mercury-ui-text-placeholder">
                Lifetime Points
              </p>
              <p className="mt-1 font-display text-3xl text-white">
                {account.lifetimePoints.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-mercury-ui-success flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" /> Active Member
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
              <p className="text-xs uppercase tracking-wider text-mercury-ui-text-placeholder">
                Earning Rate
              </p>
              <p className="mt-1 font-display text-3xl text-white">
                {settings.loyaltyPointsPerUnit} pts
              </p>
              <p className="mt-1 text-xs text-mercury-ui-text-secondary">
                per Rs. 100 spent online
              </p>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            {locationList.map((loc, idx) => (
              <Link
                key={loc.slug}
                href={`/menu/${loc.slug}`}
                className={
                  idx === 0
                    ? "rounded-full bg-mercury-ui-brand-primary px-6 py-3 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light"
                    : "rounded-full border border-white/20 px-6 py-3 text-sm font-medium text-white transition hover:border-mercury-ui-brand-primary hover:text-mercury-ui-brand-primary"
                }
              >
                Order {loc.shortName}
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Points Activity */}
        <div className="rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-6 sm:p-8">
          <h3 className="font-display text-xl text-white">Points Activity</h3>
          {account.transactions && account.transactions.length > 0 ? (
            <ul className="mt-4 divide-y divide-white/10">
              {account.transactions.slice(0, 8).map((tx) => (
                <li
                  key={tx.id}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <div>
                    <p className="text-white">{tx.description}</p>
                    <p className="text-xs text-mercury-ui-text-placeholder">
                      {new Date(tx.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`font-semibold ${
                      tx.type === "redeem" ? "text-mercury-ui-warning" : "text-mercury-ui-success"
                    }`}
                  >
                    {tx.type === "redeem" ? "-" : "+"}
                    {Math.abs(tx.points)} pts
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-mercury-ui-text-placeholder">
              Your points history will appear here as you place online orders at{" "}
              {branchNamesJoined}.
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-6 sm:p-9 shadow-2xl">
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-mercury-ui-brand-primary/35 bg-mercury-ui-brand-primary/10 text-mercury-ui-brand-primary">
          <Sparkles className="h-6 w-6" />
        </div>
        <p className="text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
          {brand.name} Rewards
        </p>
        <h2 className="mt-1 font-display text-3xl text-white">
          {step === "phone" ? "Sign in or Join" : "Enter Verification Code"}
        </h2>
        <p className="mt-2 text-sm text-mercury-ui-text-secondary">
          {step === "phone"
            ? `Earn ${settings.loyaltyPointsPerUnit} points per Rs. 100 on eligible online orders and redeem 1 point = Rs. 1 toward house favorites.`
            : `We sent a 6-digit code to ${phone}.`}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-2xl border border-mercury-ui-danger/40 bg-mercury-ui-danger/10 p-3.5 text-sm text-mercury-ui-danger"
        >
          {error}
        </div>
      )}

      {statusMessage && step === "code" && (
        <div className="mb-5 rounded-2xl border border-mercury-ui-success/30 bg-mercury-ui-success/10 p-3.5 text-xs text-mercury-ui-success">
          {statusMessage}
        </div>
      )}

      {step === "phone" ? (
        <form onSubmit={handleRequestOtp} noValidate className="space-y-5">
          <div>
            <label
              htmlFor="login-phone"
              className="mb-2 flex items-center gap-1.5 text-sm font-medium text-white"
            >
              <Phone className="h-4 w-4 text-mercury-ui-brand-primary" />
              Mobile Phone Number
            </label>
            <input
              id="login-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder={TEMPLATE_CONFIG.regional.phonePlaceholder}
              value={phone}
              onChange={(e) => {
                setPhone(formatPhoneInput(e.target.value));
                setError(null);
              }}
              className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3.5 text-base tracking-wide text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-mercury-ui-brand-primary py-3.5 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending Code...
              </>
            ) : (
              "Continue with Mobile Number"
            )}
          </button>

          <p className="text-center text-xs text-mercury-ui-text-placeholder">
            By signing in, you agree to our{" "}
            <Link href="/terms#brandTerms" className="text-mercury-ui-brand-primary underline">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/terms#brandPrivacy" className="text-mercury-ui-brand-primary underline">
              Privacy Policy
            </Link>
            .
          </p>
        </form>
      ) : (
        <form onSubmit={handleVerifyCode} noValidate className="space-y-4">
          <div className="rounded-xl border border-mercury-ui-brand-primary/30 bg-mercury-ui-primary px-4 py-2.5 text-center text-xs text-mercury-ui-brand-primary">
            Demo code: <span className="font-mono font-bold">123456</span>
          </div>

          <div>
            <label
              htmlFor="login-code"
              className="mb-2 flex items-center gap-1.5 text-sm font-medium text-white"
            >
              <ShieldCheck className="h-4 w-4 text-mercury-ui-brand-primary" />
              6-Digit Verification Code
            </label>
            <input
              id="login-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="123456"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                setError(null);
              }}
              className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3.5 text-center font-mono text-xl tracking-[0.4em] text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 pt-1">
            <div>
              <label
                htmlFor="login-name"
                className="mb-1 block text-xs text-mercury-ui-text-placeholder"
              >
                Your Name (optional for new members)
              </label>
              <input
                id="login-name"
                type="text"
                placeholder="Full name"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-3.5 py-2.5 text-sm text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="login-email"
                className="mb-1 block text-xs text-mercury-ui-text-placeholder"
              >
                Email for receipts & rewards (optional)
              </label>
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-3.5 py-2.5 text-sm text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-mercury-ui-brand-primary py-3.5 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Verifying...
              </>
            ) : (
              "Verify & Sign In"
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setStep("phone");
              setCode("");
              setError(null);
            }}
            className="flex w-full items-center justify-center gap-1.5 py-2 text-xs text-mercury-ui-text-placeholder hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Use a different phone number
          </button>
        </form>
      )}
    </div>
  );
}
