"use client";

import React from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import type { FaqSectionConfig } from "@/types/site";

function renderRichFaqAnswer(answerHtml: string): React.ReactNode {
  const linkPattern = /<a\s+href="([^"]+)"[^>]*>([^<]+)<\/a>/gi;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = linkPattern.exec(answerHtml)) !== null) {
    if (match.index > lastIndex) {
      parts.push(answerHtml.slice(lastIndex, match.index));
    }
    const href = match[1];
    const label = match[2];
    const isInternal = href.startsWith("/");

    if (isInternal) {
      parts.push(
        <Link
          key={`faq-link-${keyIdx++}`}
          href={href}
          className="text-mercury-ui-brand-primary underline underline-offset-4 hover:text-mercury-ui-brand-light transition-colors"
        >
          {label}
        </Link>
      );
    } else {
      parts.push(
        <a
          key={`faq-link-${keyIdx++}`}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-mercury-ui-brand-primary underline underline-offset-4 hover:text-mercury-ui-brand-light transition-colors"
        >
          {label}
        </a>
      );
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < answerHtml.length) {
    parts.push(answerHtml.slice(lastIndex));
  }

  return parts.length > 0 ? parts : answerHtml;
}

export function FaqSection({ config }: { config: FaqSectionConfig }) {
  return (
    <section className="py-16 md:py-24 bg-mercury-ui-primary">
      <div className="mx-auto max-w-section-content px-4 md:px-8">
        <div className="mx-auto max-w-3xl">
          <h2 className="title-3xl md:title-4xl text-white mb-8 md:mb-10">
            {config.heading}
          </h2>

          <div className="space-y-3.5">
            {config.items.map((item, idx) => (
              <details
                key={item.id}
                open={idx === 0}
                className="group rounded-2xl border border-white/10 bg-mercury-ui-tertiary/75 px-5 py-4 transition-colors open:border-mercury-ui-brand-primary/40 md:px-6 md:py-5"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-base font-medium text-white md:text-lg [&::-webkit-details-marker]:hidden">
                  <span>{item.question}</span>
                  <ChevronDown className="h-5 w-5 shrink-0 text-mercury-ui-brand-primary transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <div className="mt-3.5 border-t border-white/10 pt-3.5 text-sm leading-relaxed text-mercury-ui-text-secondary md:text-base">
                  {renderRichFaqAnswer(item.answerHtml)}
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
