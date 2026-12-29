import { z } from "zod";
import { LOCATION_SLUGS, type LocationSlug } from "@/config/site.config";
import { isValidPhone, normalizePhone } from "@/lib/format";
import type { ModifierSelectionInput } from "@/lib/pricing";

export const locationSlugSchema = z.enum(
  LOCATION_SLUGS as unknown as [LocationSlug, ...LocationSlug[]]
);
export const fulfillmentSchema = z.enum(["pickup", "delivery"]);

export const modifierSelectionSchema: z.ZodType<ModifierSelectionInput> = z.lazy(
  () =>
    z.object({
      groupId: z.string().trim().min(1),
      optionId: z.string().trim().min(1),
      nestedSelections: z.array(modifierSelectionSchema).optional(),
    })
);

export const reservationSchema = z.object({
  locationSlug: locationSlugSchema,
  date: z
    .string()
    .trim()
    .min(4, "Please select a reservation date.")
    .max(40),
  time: z
    .string()
    .trim()
    .min(2, "Please select a reservation time.")
    .max(40),
  partySize: z.coerce
    .number()
    .int()
    .min(1, "Party size must be at least 1 guest.")
    .max(20, "For parties larger than 20, please contact us for catering."),
  guestName: z.string().trim().min(2, "Guest name is required.").max(100),
  guestEmail: z.string().trim().email("Please enter a valid email address."),
  guestPhone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number.")
    .max(30),
  occasion: z.string().trim().max(100).optional(),
  seatingPreference: z.string().trim().max(100).optional(),
  specialRequests: z.string().trim().max(500).optional(),
});

export const cateringSchema = z.object({
  locationSlug: locationSlugSchema,
  fulfillment: z.enum(["Delivery", "Pickup"]),
  eventDate: z.string().trim().min(4, "Event date is required.").max(40),
  eventTime: z.string().trim().max(40).optional(),
  guestRange: z
    .string()
    .trim()
    .min(1, "Estimated guest count is required.")
    .max(40),
  eventType: z.string().trim().max(100).optional(),
  contactName: z.string().trim().min(2, "Contact name is required.").max(100),
  contactEmail: z.string().trim().email("Please enter a valid email address."),
  contactPhone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number.")
    .max(30),
  companyName: z.string().trim().max(120).optional(),
  deliveryAddress: z.string().trim().max(300).optional(),
  notes: z.string().trim().max(1500).optional(),
});

export const careerSchema = z.object({
  locationSlug: locationSlugSchema,
  position: z.string().trim().min(2, "Please choose a position.").max(120),
  applicantName: z.string().trim().min(2, "Full name is required.").max(100),
  applicantEmail: z.string().trim().email("Please enter a valid email address."),
  applicantPhone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number.")
    .max(30),
  availability: z
    .string()
    .trim()
    .min(1, "Please specify your availability.")
    .max(200),
  experienceSummary: z.string().trim().max(2000).optional().default(""),
});

export const MAX_RESUME_BYTES = 10 * 1024 * 1024; // 10 MB

export function validatePdfResumeFile(
  file: File | null | undefined
):
  | { valid: true; fileName: string; mimeType: string; sizeBytes: number }
  | { valid: false; error: string } {
  if (!file) {
    return { valid: false, error: "No file provided." };
  }

  const fileName = file.name?.trim() ?? "";
  const mimeType = (file.type || "").toLowerCase();
  const hasPdfExtension = fileName.toLowerCase().endsWith(".pdf");
  const isPdfMime =
    mimeType === "application/pdf" ||
    mimeType === "application/x-pdf" ||
    (mimeType === "application/octet-stream" && hasPdfExtension);

  if (!hasPdfExtension || !isPdfMime) {
    return {
      valid: false,
      error: "Resume must be a valid PDF file (.pdf).",
    };
  }

  if (file.size <= 0) {
    return { valid: false, error: "Uploaded PDF file is empty." };
  }

  if (file.size > MAX_RESUME_BYTES) {
    return {
      valid: false,
      error: "Resume PDF must be 10 MB or smaller.",
    };
  }

  return {
    valid: true,
    fileName,
    mimeType: mimeType || "application/pdf",
    sizeBytes: file.size,
  };
}

export const giftCardPurchaseSchema = z.object({
  themeId: z.string().trim().min(1, "Please select a gift card design."),
  amountPkr: z.coerce
    .number()
    .int("Gift card amount must be a whole rupee (PKR) value.")
    .min(500, "Gift card amount must be at least Rs. 500.")
    .max(500000, "Gift card amount cannot exceed Rs. 500,000."),
  purchaserName: z
    .string()
    .trim()
    .min(2, "Purchaser name is required.")
    .max(100),
  purchaserEmail: z
    .string()
    .trim()
    .email("Please enter a valid purchaser email."),
  recipientName: z
    .string()
    .trim()
    .min(2, "Recipient name is required.")
    .max(100),
  recipientEmail: z
    .string()
    .trim()
    .email("Please enter a valid recipient email."),
  message: z.string().trim().max(500).optional(),
  deliveryDate: z.string().trim().max(40).optional(),
  createPaymentIntent: z.boolean().optional(),
  paymentIntentId: z.string().trim().optional(),
});

export const orderCheckoutSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(2, "Customer name is required.").max(100),
    email: z.string().trim().email("Please enter a valid email address."),
    phone: z
      .string()
      .trim()
      .min(7, "Please enter a valid phone number.")
      .max(30),
    deliveryAddress: z.string().trim().max(300).optional(),
    deliveryInstructions: z.string().trim().max(300).optional(),
  }),
  paymentMethod: z.enum(["card", "gift_card", "pay_at_store"]).default("card"),
  giftCardCode: z.string().trim().max(40).optional(),
  tipPercent: z.number().min(0).max(100).optional(),
  customTipPkr: z.number().int().min(0).max(100000).optional(),
  promoCode: z.string().trim().max(40).optional(),
  redeemPoints: z.number().int().min(0).max(1000000).optional(),
  groupOrderId: z.string().trim().max(80).optional(),
  locationSlug: locationSlugSchema.optional(),
  fulfillment: fulfillmentSchema.optional(),
  scheduledFor: z.string().trim().max(80).nullable().optional(),
  items: z
    .array(
      z.object({
        menuItemId: z.string().trim().min(1),
        quantity: z.number().int().min(1).max(99),
        selectedModifiers: z.array(modifierSelectionSchema).optional().default([]),
        specialInstructions: z.string().trim().max(300).optional(),
      })
    )
    .optional(),
});

export const createGroupOrderSchema = z.object({
  locationSlug: locationSlugSchema,
  fulfillment: fulfillmentSchema.optional().default("pickup"),
  hostName: z.string().trim().min(2, "Host name is required.").max(80),
  hostEmail: z
    .union([z.string().trim().email("Invalid host email."), z.literal("")])
    .optional(),
  spendingLimitPkr: z.coerce
    .number()
    .int("Spending limit must be a whole PKR rupee amount.")
    .min(500, "Spending limit must be at least Rs. 500.")
    .max(500000, "Spending limit cannot exceed Rs. 500,000.")
    .optional(),
  closeTime: z.string().trim().max(80).optional(),
});

export const groupOrderAddItemSchema = z.object({
  participantName: z
    .string()
    .trim()
    .min(1, "Please enter your name to join the group order.")
    .max(80),
  participantId: z.string().trim().max(80).optional(),
  menuItemId: z.string().trim().min(1, "Menu item ID is required."),
  quantity: z.coerce.number().int().min(1).max(50).default(1),
  selectedModifiers: z.array(modifierSelectionSchema).optional().default([]),
  specialInstructions: z.string().trim().max(300).optional(),
});

export { isValidPhone, normalizePhone };

export const loginOtpRequestSchema = z.object({
  phone: z
    .string()
    .trim()
    .refine((val) => isValidPhone(val), {
      message: "Please enter a valid mobile number (e.g. 0300-5550140 or +92 300 5550140).",
    }),
  name: z.string().trim().max(100).optional(),
  email: z
    .union([z.string().trim().email("Please enter a valid email."), z.literal("")])
    .optional(),
});

export const loginOtpVerifySchema = z.object({
  phone: z
    .string()
    .trim()
    .refine((val) => isValidPhone(val), {
      message: "Please enter a valid mobile number (e.g. 0300-5550140 or +92 300 5550140).",
    }),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Please enter a 6-digit verification code."),
  name: z.string().trim().max(100).optional(),
  email: z
    .union([z.string().trim().email("Please enter a valid email."), z.literal("")])
    .optional(),
});

export function formatZodError(error: z.ZodError): {
  error: string;
  fieldErrors: Record<string, string[] | undefined>;
} {
  const flattened = error.flatten();
  const firstFieldMsg = Object.values(flattened.fieldErrors).flat()[0];
  const firstFormMsg = flattened.formErrors[0];
  return {
    error: firstFieldMsg || firstFormMsg || "Invalid request payload.",
    fieldErrors: flattened.fieldErrors,
  };
}
