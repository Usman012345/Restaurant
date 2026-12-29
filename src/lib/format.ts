import { TEMPLATE_CONFIG } from "@/config/site.config";
import type { DayOfWeek } from "@/types/site";

const currencyFormatter = new Intl.NumberFormat(TEMPLATE_CONFIG.currency.locale, {
  minimumFractionDigits: TEMPLATE_CONFIG.currency.decimals,
  maximumFractionDigits: TEMPLATE_CONFIG.currency.decimals,
});

/**
 * Formats an integer PKR rupee amount (NOT paisas) for display, e.g. 2450 -> "Rs. 2,450".
 */
export function formatPkr(amountPkr: number): string {
  const safe = Number.isFinite(amountPkr) ? Math.round(amountPkr) : 0;
  const sign = safe < 0 ? "-" : "";
  const abs = Math.abs(safe);
  return `${sign}${TEMPLATE_CONFIG.currency.symbol} ${currencyFormatter.format(abs)}`;
}

/** Alias for template ergonomics */
export const formatCurrency = formatPkr;

/** Converts a whole PKR rupee number to an editable numeric input string. */
export function pkrToInputValue(amountPkr: number): string {
  const safe = Number.isFinite(amountPkr) ? Math.round(amountPkr) : 0;
  return String(safe);
}

/** Parses a whole PKR rupee numeric string into a non-negative integer. */
export function parsePkrInput(input: string): number {
  const cleaned = input.replace(/[^\d.-]/g, "");
  const num = Number.parseFloat(cleaned);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.round(num);
}

/**
 * Normalizes Pakistani mobile and landline numbers to E.164 (+92...).
 * Supports:
 * - 03001234567 -> +923001234567
 * - +92 300 1234567 -> +923001234567
 * - 0092 300 1234567 -> +923001234567
 * - 3001234567 -> +923001234567
 * - 04235751234 -> +924235751234
 */
export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 0) return "";
  if (digits.startsWith("0092")) {
    let sub = digits.slice(4);
    if (sub.startsWith("0") && sub.length >= 10 && sub.length <= 12) {
      sub = sub.slice(1);
    }
    if (/^[1-9]\d{8,10}$/.test(sub)) {
      return `+92${sub}`;
    }
    return digits;
  }
  if (digits.startsWith("92")) {
    let sub = digits.slice(2);
    if (sub.startsWith("0") && sub.length >= 10 && sub.length <= 12) {
      sub = sub.slice(1);
    }
    if (/^[1-9]\d{8,10}$/.test(sub)) {
      return `+92${sub}`;
    }
    return digits;
  }
  if (digits.startsWith("0")) {
    if (!digits.startsWith("00") && /^0[1-9]\d{8,10}$/.test(digits)) {
      return `+92${digits.slice(1)}`;
    }
    return digits;
  }
  if (digits.length === 10 && digits.startsWith("3")) {
    return `+92${digits}`;
  }
  if (digits.length >= 7) {
    return `+${digits}`;
  }
  return digits;
}

/**
 * Validates that a phone string normalizes to a valid E.164 number consistent with normalizePhone().
 */
export function isValidPhone(raw: string): boolean {
  const normalized = normalizePhone(raw);
  return /^\+[1-9]\d{9,12}$/.test(normalized);
}

function formatPakistanInternational(rawRest: string): string {
  const rest =
    rawRest.startsWith("0") && rawRest.length >= 2 && rawRest[1] !== "0"
      ? rawRest.slice(1, 12)
      : rawRest.slice(0, 11);
  if (rest.length === 0) return "+92";
  if (rest.length <= 3) return `+92 ${rest}`;
  return `+92 ${rest.slice(0, 3)} ${rest.slice(3, 11)}`;
}

/**
 * Formats user-typed Pakistani phone numbers cleanly without truncating valid numbers.
 * Aligns with normalizePhone() including 0092..., +92..., 92..., 03..., and 042... inputs.
 */
export function formatPhoneInput(raw: string): string {
  const trimmed = raw.trim();
  const hasPlus = trimmed.startsWith("+");
  const allDigits = raw.replace(/\D/g, "");
  if (allDigits.length === 0) return hasPlus ? "+" : "";

  if (allDigits.startsWith("0092")) {
    return formatPakistanInternational(allDigits.slice(4));
  }

  if (allDigits.startsWith("92")) {
    return formatPakistanInternational(allDigits.slice(2));
  }

  if (hasPlus) {
    return `+${allDigits.slice(0, 13)}`;
  }

  if (allDigits.startsWith("03")) {
    const digits = allDigits.slice(0, 11);
    if (digits.length <= 4) return digits;
    return `${digits.slice(0, 4)}-${digits.slice(4, 11)}`;
  }

  if (allDigits.startsWith("042")) {
    const digits = allDigits.slice(0, 12);
    if (digits.length <= 3) return digits;
    if (digits.length <= 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7, 12)}`;
  }

  const digits = allDigits.slice(0, 12);
  if (digits.length <= 4) return digits;
  return `${digits.slice(0, 4)}-${digits.slice(4, 12)}`;
}

const DAYS_ORDER: DayOfWeek[] = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export function getStoreDateParts(
  date: Date = new Date(),
  timeZone: string = TEMPLATE_CONFIG.regional.timeZone
): {
  dayIndex: number;
  dayName: DayOfWeek;
  minutesSinceMidnight: number;
  year: number;
  month: number;
  dayOfMonth: number;
  dateKey: string;
} {
  try {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      weekday: "long",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const parts = formatter.formatToParts(date);
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
    const weekday = get("weekday") as DayOfWeek;
    const dayIndex = Math.max(0, DAYS_ORDER.indexOf(weekday));
    const hour = Number.parseInt(get("hour"), 10) % 24;
    const minute = Number.parseInt(get("minute"), 10);
    const year = Number.parseInt(get("year"), 10);
    const month = Number.parseInt(get("month"), 10);
    const dayOfMonth = Number.parseInt(get("day"), 10);
    const dateKey = `${year}-${String(month).padStart(2, "0")}-${String(dayOfMonth).padStart(2, "0")}`;
    return {
      dayIndex,
      dayName: DAYS_ORDER[dayIndex] ?? "Sunday",
      minutesSinceMidnight: hour * 60 + minute,
      year,
      month,
      dayOfMonth,
      dateKey,
    };
  } catch {
    const dayIndex = date.getDay();
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const dayOfMonth = date.getDate();
    return {
      dayIndex,
      dayName: DAYS_ORDER[dayIndex] ?? "Sunday",
      minutesSinceMidnight: date.getHours() * 60 + date.getMinutes(),
      year,
      month,
      dayOfMonth,
      dateKey: `${year}-${String(month).padStart(2, "0")}-${String(dayOfMonth).padStart(2, "0")}`,
    };
  }
}
