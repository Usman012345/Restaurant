"use client";

import React from "react";
import { AlertTriangle, X } from "lucide-react";

export function SectionCard({
  title,
  description,
  actions,
  children,
  className = "",
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-white/10 bg-[#1A1A1A] p-5 sm:p-6 ${className}`}
    >
      <div className="mb-5 flex flex-col gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-display text-xl tracking-wide text-white">{title}</h3>
          {description ? (
            <p className="mt-1 text-xs text-[#AAAAAA]">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      {children}
    </section>
  );
}

export function FieldLabel({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wider text-[#D6D6D6]">
          {label}
        </span>
        {hint ? <span className="text-[11px] text-[#AAAAAA]">{hint}</span> : null}
      </div>
      {children}
    </label>
  );
}

const INPUT_BASE =
  "w-full rounded-[10px] border border-[#707070]/60 bg-[#0D0D0D] px-3.5 py-2.5 text-sm text-white placeholder-[#AAAAAA]/60 transition-colors focus:border-[#D49653] focus:outline-none";

export function TextInput({
  value,
  onChange,
  placeholder,
  type = "text",
  disabled = false,
  className = "",
  step,
  min,
  max,
}: {
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: "text" | "url" | "email" | "number" | "password" | "tel";
  disabled?: boolean;
  className?: string;
  step?: string;
  min?: string | number;
  max?: string | number;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      step={step}
      min={min}
      max={max}
      className={`${INPUT_BASE} disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    />
  );
}

export function TextArea({
  value,
  onChange,
  placeholder,
  rows = 3,
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  className?: string;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className={`${INPUT_BASE} resize-y ${className}`}
    />
  );
}

export function SelectInput({
  value,
  onChange,
  options,
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  className?: string;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`${INPUT_BASE} ${className}`}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value} className="bg-[#1A1A1A] text-white">
          {opt.label}
        </option>
      ))}
    </select>
  );
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
  danger = false,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#0D0D0D]/80 px-4 py-3 text-left transition-colors hover:border-white/20"
    >
      <div>
        <div className="text-sm font-medium text-white">{label}</div>
        {description ? (
          <div className="mt-0.5 text-xs text-[#AAAAAA]">{description}</div>
        ) : null}
      </div>
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
          checked
            ? danger
              ? "bg-[#FF4750]"
              : "bg-[#D49653]"
            : "bg-[#4D4D4D]"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-[#0D0D0D] transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </span>
    </button>
  );
}

export function GoldButton({
  children,
  onClick,
  type = "button",
  disabled = false,
  className = "",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#D49653] px-4 py-2 text-sm font-semibold text-[#1A1A1A] transition-colors hover:bg-[#EDA85C] active:bg-[#BA8449] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  onClick,
  type = "button",
  disabled = false,
  className = "",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-[10px] border border-white/15 bg-[#0D0D0D] px-3.5 py-2 text-sm font-medium text-[#D6D6D6] transition-colors hover:border-[#D49653]/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

export function DangerButton({
  children,
  onClick,
  type = "button",
  disabled = false,
  className = "",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-[10px] border border-[#FF4750]/40 bg-[#FF4750]/10 px-3.5 py-2 text-sm font-medium text-[#FF4750] transition-colors hover:bg-[#FF4750]/20 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

export function ImagePreviewField({
  label,
  value,
  onChange,
  placeholder = "https://...",
  previewBg = "dark",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  previewBg?: "dark" | "light";
}) {
  return (
    <div className="space-y-2">
      <FieldLabel label={label}>
        <TextInput value={value} onChange={onChange} placeholder={placeholder} type="url" />
      </FieldLabel>
      {value.trim() ? (
        <div
          className={`flex h-20 items-center justify-center overflow-hidden rounded-lg border border-white/10 p-2 ${
            previewBg === "light" ? "bg-white/95" : "bg-[#0D0D0D]"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt={label}
            className="max-h-full max-w-full rounded object-contain"
          />
        </div>
      ) : null}
    </div>
  );
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  danger = true,
  requireKeyword,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  requireKeyword?: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const [typed, setTyped] = React.useState("");

  React.useEffect(() => {
    if (!open) setTyped("");
  }, [open]);

  if (!open) return null;

  const canConfirm = !requireKeyword || typed.trim() === requireKeyword;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#1A1A1A] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-full ${
                danger ? "bg-[#FF4750]/15 text-[#FF4750]" : "bg-[#D49653]/15 text-[#D49653]"
              }`}
            >
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h4 className="font-display text-xl text-white">{title}</h4>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1 text-[#AAAAAA] hover:bg-white/5 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#D6D6D6]">{message}</p>

        {requireKeyword ? (
          <div className="mt-4">
            <FieldLabel label={`Type ${requireKeyword} to confirm`}>
              <TextInput
                value={typed}
                onChange={setTyped}
                placeholder={requireKeyword}
              />
            </FieldLabel>
          </div>
        ) : null}

        <div className="mt-6 flex items-center justify-end gap-2">
          <GhostButton onClick={onCancel}>Cancel</GhostButton>
          {danger ? (
            <DangerButton onClick={onConfirm} disabled={!canConfirm}>
              {confirmLabel}
            </DangerButton>
          ) : (
            <GoldButton onClick={onConfirm} disabled={!canConfirm}>
              {confirmLabel}
            </GoldButton>
          )}
        </div>
      </div>
    </div>
  );
}
