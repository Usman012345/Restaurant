"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useSite } from "@/components/providers/SiteProvider";
import { checkAdminAuth } from "./adminApi";
import { AdminLogin } from "./AdminLogin";
import { AdminDashboard } from "./AdminDashboard";

export function AdminPortal() {
  const { refreshConfig } = useSite();
  const [status, setStatus] = useState<"checking" | "unauthenticated" | "authenticated">(
    "checking"
  );

  const verifySession = useCallback(async () => {
    setStatus("checking");
    try {
      const ok = await checkAdminAuth();
      setStatus(ok ? "authenticated" : "unauthenticated");
    } catch {
      setStatus("unauthenticated");
    }
  }, []);

  useEffect(() => {
    void verifySession();
  }, [verifySession]);

  if (status === "checking") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0D0D0D] text-white">
        <Loader2 className="h-7 w-7 animate-spin text-[#D49653]" />
        <p className="mt-3 text-xs uppercase tracking-[0.2em] text-[#AAAAAA]">
          Verifying Session
        </p>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return <AdminLogin onSuccess={() => setStatus("authenticated")} />;
  }

  return (
    <AdminDashboard
      onSignedOut={() => setStatus("unauthenticated")}
      refreshSiteConfig={refreshConfig}
    />
  );
}
