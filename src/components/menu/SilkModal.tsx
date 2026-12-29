"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

interface SilkModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
  hideHeader?: boolean;
}

export function SilkModal({
  open,
  onClose,
  title,
  maxWidthClass = "md:max-w-lg",
  children,
  hideHeader = false,
}: SilkModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title ?? "Dialog"}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal / Bottom Sheet Panel */}
      <div
        className={`relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl bg-white text-[#0D0D0D] shadow-2xl md:max-h-[88vh] md:rounded-2xl ${maxWidthClass} [animation:silkSheetSlideUp_0.28s_cubic-bezier(0.16,1,0.3,1)_forwards] md:[animation:silkDialogDesktopEnter_0.2s_ease-out_forwards]`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="flex justify-center pt-2.5 pb-1 md:hidden">
          <div className="h-1 w-10 rounded-full bg-gray-300" />
        </div>

        {!hideHeader && (
          <div className="flex items-center justify-between border-b border-gray-200 px-5 py-3.5 md:px-6 md:py-4">
            <h2 className="text-lg font-semibold text-[#0D0D0D]">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F3F4F6] text-[#0D0D0D] transition hover:bg-gray-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {children}
      </div>
    </div>
  );
}
