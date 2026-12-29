"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { useSite } from "@/components/providers/SiteProvider";

export function MobileBottomBar() {
  const pathname = usePathname() || "/";
  const { config, isMobileMenuOpen } = useSite();
  const [visible, setVisible] = useState(false);

  const isMarketingPage =
    !pathname.startsWith("/menu") &&
    !pathname.startsWith("/admin") &&
    !pathname.startsWith("/checkout");

  useEffect(() => {
    if (!isMarketingPage) {
      setVisible(false);
      return;
    }

    const onScroll = () => {
      setVisible(window.scrollY > 180);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isMarketingPage]);

  if (!isMarketingPage) {
    return null;
  }

  const shouldShow = visible && !isMobileMenuOpen;

  return (
    <div
      id="mobile-bottom-bar"
      className={[
        "fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-mercury-ui-primary/95 px-4 py-3 backdrop-blur-md transition-transform duration-200 ease-out md:hidden",
        shouldShow ? "translate-y-0" : "translate-y-full pointer-events-none",
      ].join(" ")}
    >
      <Link
        href={config.header.orderCtaHref}
        className="flex w-full items-center justify-center gap-1.5 rounded-full bg-mercury-ui-brand-primary px-6 py-3.5 text-base font-semibold text-mercury-ui-brand-accessible-over-primary shadow-lg hover:bg-mercury-ui-brand-light transition-colors"
      >
        <span>{config.header.orderCtaLabel}</span>
        <ChevronRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
