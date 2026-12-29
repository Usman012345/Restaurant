"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { HeroConfig } from "@/types/site";

export function HeroSection({ config }: { config: HeroConfig }) {
  const hasVideo = Boolean(config.videoWebmUrl?.trim() || config.videoMp4Url?.trim());

  return (
    <section
      aria-label="Hero"
      className="relative flex min-h-[500px] w-full items-end overflow-hidden bg-black md:h-[calc(100vh-168px)] md:min-h-[640px] md:max-h-[752px]"
    >
      {/* Background Media */}
      {hasVideo ? (
        <video
          autoPlay
          loop
          muted
          playsInline
          poster={config.posterUrl}
          className="absolute inset-0 h-full w-full object-cover animate-hero-parallax"
        >
          {config.videoWebmUrl && (
            <source src={config.videoWebmUrl} type="video/webm" />
          )}
          {config.videoMp4Url && (
            <source src={config.videoMp4Url} type="video/mp4" />
          )}
        </video>
      ) : (
        <img
          src={config.posterUrl}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover animate-hero-parallax"
        />
      )}

      {/* Gradient Scrims */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hero-radial-scrim"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hero-scrim"
      />

      {/* Foreground Content */}
      <div className="relative z-10 mx-auto w-full max-w-section-content px-4 pb-12 pt-28 md:px-8 md:pb-16">
        <div className="max-w-3xl">
          <h1 className="font-display text-[40px] leading-[1.12] tracking-tight text-white sm:text-[56px] sm:leading-[1.1] md:title-5xl">
            {config.title}
          </h1>

          {config.subtitle && (
            <p className="mt-4 max-w-2xl text-base text-mercury-ui-text-secondary sm:text-lg md:text-xl">
              {config.subtitle}
            </p>
          )}

          <div className="mt-7">
            <Link
              href={config.ctaHref}
              className="inline-flex items-center gap-1.5 rounded-full bg-mercury-ui-brand-primary px-7 py-3.5 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary shadow-lg hover:bg-mercury-ui-brand-light transition-colors md:text-base"
            >
              <span>{config.ctaLabel}</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
