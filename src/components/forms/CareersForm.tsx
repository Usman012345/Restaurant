"use client";

import React, { useRef, useState } from "react";
import {
  CheckCircle2,
  FileText,
  Loader2,
  MapPin,
  Upload,
  X,
} from "lucide-react";
import { LOCATION_SLUGS, TEMPLATE_CONFIG } from "@/config/site.config";
import { DEFAULT_SITE_CONFIG } from "@/data/default-config";
import { formatPhoneInput, isValidPhone } from "@/lib/format";
import type { BrandConfig, LocationConfig, LocationSlug } from "@/types/site";

interface CareersFormProps {
  locations?: Record<LocationSlug, LocationConfig>;
  brand?: BrandConfig;
}

export function CareersForm({
  locations = DEFAULT_SITE_CONFIG.locations,
  brand = DEFAULT_SITE_CONFIG.brand,
}: CareersFormProps) {
  const [locationSlug, setLocationSlug] = useState<LocationSlug>(LOCATION_SLUGS[0]);
  const [position, setPosition] = useState("Server");
  const [availability, setAvailability] = useState("Full-Time");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [comment, setComment] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<{
    applicantName: string;
    locationLabel: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0] ?? null;
    if (!selected) {
      setFile(null);
      return;
    }
    const isPdf =
      selected.type === "application/pdf" ||
      selected.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setErrors((prev) => ({
        ...prev,
        attachment: "Please upload a PDF file (.pdf).",
      }));
      e.target.value = "";
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        attachment: "PDF file must be under 10 MB.",
      }));
      e.target.value = "";
      return;
    }
    setFile(selected);
    setErrors((prev) => ({ ...prev, attachment: "", commentOrFile: "" }));
  }

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (position.trim().length < 2) next.position = "Please choose a position.";
    if (!availability.trim()) {
      next.availability = "Please specify your availability.";
    }
    if (!fullName.trim()) next.fullName = "Full name is required.";
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (!isValidPhone(phone)) {
      next.phone = `Please enter a valid mobile number (e.g. ${TEMPLATE_CONFIG.regional.phonePlaceholder}).`;
    }
    if (!file && comment.trim().length < 5) {
      next.commentOrFile =
        "Please provide at least a brief comment (5+ characters) about your experience or attach a PDF resume.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);
    if (!validate()) return;

    const formData = new FormData();
    formData.append("locationSlug", locationSlug);
    formData.append("position", position.trim());
    formData.append("availability", availability.trim());
    formData.append("fullName", fullName.trim());
    formData.append("applicantName", fullName.trim());
    formData.append("email", email.trim());
    formData.append("applicantEmail", email.trim());
    formData.append("phone", phone.trim());
    formData.append("applicantPhone", phone.trim());
    formData.append("comment", comment.trim());
    formData.append("experienceSummary", comment.trim());
    if (file) {
      formData.append("attachment", file);
      formData.append("resume", file);
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/careers", {
        method: "POST",
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setServerError(
          data?.error || "We could not submit your application. Please try again."
        );
        return;
      }

      const loc = locations[locationSlug];
      setSubmitted({
        applicantName: fullName.trim(),
        locationLabel: `${loc.shortName} (${loc.street})`,
      });
    } catch {
      setServerError("Network error while submitting your application.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-3xl border border-mercury-ui-brand-primary/40 bg-mercury-ui-tertiary p-8 sm:p-10">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-mercury-ui-success/15 text-mercury-ui-success">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
              Application Received
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-white">
              Thank you for applying, {submitted.applicantName}
            </h2>
          </div>
        </div>
        <p className="mt-4 text-sm text-mercury-ui-text-secondary">
          Our hiring manager for{" "}
          <span className="font-medium text-white">
            {submitted.locationLabel}
          </span>{" "}
          has received your application and will contact you if your background
          matches our current openings.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(null);
            setComment("");
            setFile(null);
            if (fileInputRef.current) fileInputRef.current.value = "";
          }}
          className="mt-6 rounded-full bg-mercury-ui-brand-primary px-6 py-3 text-sm font-medium text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light"
        >
          Submit another application
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-3xl border border-white/10 bg-mercury-ui-tertiary p-6 sm:p-10 shadow-2xl"
    >
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-mercury-ui-brand-primary">
          Join the {brand.name} Team
        </p>
        <h2 className="mt-2 font-display text-2xl sm:text-3xl text-white">
          Apply today
        </h2>
        <p className="mt-2 text-sm text-mercury-ui-text-secondary">
          Choose your preferred restaurant location and share your background or
          attach your PDF resume.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-mercury-ui-danger/40 bg-mercury-ui-danger/10 p-4 text-sm text-mercury-ui-danger"
        >
          {serverError}
        </div>
      )}

      {/* Location Radio */}
      <fieldset className="mb-6">
        <legend className="mb-3 text-sm font-medium text-white">
          Preferred Location <span className="text-mercury-ui-brand-primary">*</span>
        </legend>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {LOCATION_SLUGS.map((slug) => {
            const loc = locations[slug];
            const checked = locationSlug === slug;
            return (
              <label
                key={slug}
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                  checked
                    ? "border-mercury-ui-brand-primary bg-mercury-ui-brand-primary/10 ring-1 ring-mercury-ui-brand-primary"
                    : "border-mercury-ui-border-input/60 bg-mercury-ui-primary hover:border-mercury-ui-border-input-focused"
                }`}
              >
                <input
                  type="radio"
                  name="career-location"
                  value={slug}
                  checked={checked}
                  onChange={() => setLocationSlug(slug)}
                  className="mt-1 accent-mercury-ui-brand-primary"
                />
                <div>
                  <span className="flex items-center gap-1.5 text-sm font-medium text-white">
                    <MapPin className="h-3.5 w-3.5 text-mercury-ui-brand-primary" />
                    {loc.shortName} {loc.street}
                  </span>
                  <span className="mt-0.5 block text-xs text-mercury-ui-text-placeholder">
                    {loc.cityStateZip}
                  </span>
                </div>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Position & Availability */}
      <div className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="career-position"
            className="mb-2 block text-sm font-medium text-white"
          >
            Position <span className="text-mercury-ui-brand-primary">*</span>
          </label>
          <select
            id="career-position"
            value={position}
            onChange={(e) => {
              setPosition(e.target.value);
              setErrors((p) => ({ ...p, position: "" }));
            }}
            className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white focus:border-mercury-ui-border-input-focused focus:outline-none"
          >
            <option value="Server">Server</option>
            <option value="Host / Hostess">Host / Hostess</option>
            <option value="Beverage & Chai Barista">Beverage &amp; Chai Barista</option>
            <option value="Kitchen / Tandoor">Kitchen / Tandoor</option>
            <option value="Prep / Dishwasher">Prep / Dishwasher</option>
            <option value="Takeout & Catering Specialist">
              Takeout &amp; Catering Specialist
            </option>
            <option value="Management">Management</option>
          </select>
          {errors.position && (
            <p className="mt-1.5 text-xs text-mercury-ui-danger">{errors.position}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="career-availability"
            className="mb-2 block text-sm font-medium text-white"
          >
            Availability <span className="text-mercury-ui-brand-primary">*</span>
          </label>
          <select
            id="career-availability"
            value={availability}
            onChange={(e) => {
              setAvailability(e.target.value);
              setErrors((p) => ({ ...p, availability: "" }));
            }}
            className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white focus:border-mercury-ui-border-input-focused focus:outline-none"
          >
            <option value="Full-Time">Full-Time</option>
            <option value="Part-Time">Part-Time</option>
            <option value="Evenings & Weekends">Evenings &amp; Weekends</option>
            <option value="Lunch & Dinner Flexible">
              Lunch &amp; Dinner Flexible
            </option>
          </select>
          {errors.availability && (
            <p className="mt-1.5 text-xs text-mercury-ui-danger">{errors.availability}</p>
          )}
        </div>
      </div>

      {/* Personal Fields */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div>
          <label
            htmlFor="career-name"
            className="mb-2 block text-sm font-medium text-white"
          >
            Full name <span className="text-mercury-ui-brand-primary">*</span>
          </label>
          <input
            id="career-name"
            type="text"
            placeholder="Your full name"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              setErrors((p) => ({ ...p, fullName: "" }));
            }}
            className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
          />
          {errors.fullName && (
            <p className="mt-1.5 text-xs text-mercury-ui-danger">{errors.fullName}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="career-email"
            className="mb-2 block text-sm font-medium text-white"
          >
            Email <span className="text-mercury-ui-brand-primary">*</span>
          </label>
          <input
            id="career-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors((p) => ({ ...p, email: "" }));
            }}
            className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
          />
          {errors.email && (
            <p className="mt-1.5 text-xs text-mercury-ui-danger">{errors.email}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="career-phone"
            className="mb-2 block text-sm font-medium text-white"
          >
            Phone <span className="text-mercury-ui-brand-primary">*</span>
          </label>
          <input
            id="career-phone"
            type="tel"
            placeholder={TEMPLATE_CONFIG.regional.phonePlaceholder}
            value={phone}
            onChange={(e) => {
              setPhone(formatPhoneInput(e.target.value));
              setErrors((p) => ({ ...p, phone: "" }));
            }}
            className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
          />
          {errors.phone && (
            <p className="mt-1.5 text-xs text-mercury-ui-danger">{errors.phone}</p>
          )}
        </div>
      </div>

      {/* Comment */}
      <div className="mt-5">
        <label
          htmlFor="career-comment"
          className="mb-2 block text-sm font-medium text-white"
        >
          Comment{" "}
          <span className="text-xs font-normal text-mercury-ui-text-placeholder">
            (Required unless attaching a PDF resume)
          </span>
        </label>
        <textarea
          id="career-comment"
          rows={4}
          placeholder="Tell us what role you are interested in (Server, Host, Beverage & Chai Barista, Kitchen/Tandoor, Management), your availability, and relevant experience..."
          value={comment}
          onChange={(e) => {
            setComment(e.target.value);
            setErrors((p) => ({ ...p, commentOrFile: "" }));
          }}
          className="w-full rounded-xl border border-mercury-ui-border-input bg-mercury-ui-primary px-4 py-3 text-sm text-white placeholder-mercury-ui-text-placeholder focus:border-mercury-ui-border-input-focused focus:outline-none"
        />
      </div>

      {/* PDF Resume Attachment */}
      <div className="mt-5">
        <label className="mb-2 block text-sm font-medium text-white">
          Resume / Attachment (PDF)
        </label>
        <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-mercury-ui-border-input bg-mercury-ui-primary p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mercury-ui-tertiary text-mercury-ui-brand-primary">
              {file ? (
                <FileText className="h-5 w-5" />
              ) : (
                <Upload className="h-5 w-5" />
              )}
            </div>
            <div>
              {file ? (
                <>
                  <p className="text-sm font-medium text-white">{file.name}</p>
                  <p className="text-xs text-mercury-ui-text-placeholder">
                    {(file.size / 1024).toFixed(1)} KB · PDF attached
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm text-mercury-ui-text-secondary">
                    Attach your resume in PDF format
                  </p>
                  <p className="text-xs text-mercury-ui-text-placeholder">
                    Accepted format: .pdf (max 10 MB)
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {file && (
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                aria-label="Remove attached PDF"
                className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-2 text-xs text-mercury-ui-text-secondary hover:border-mercury-ui-danger hover:text-mercury-ui-danger"
              >
                <X className="h-3.5 w-3.5" /> Remove
              </button>
            )}
            <label className="cursor-pointer rounded-full border border-mercury-ui-brand-primary/60 px-4 py-2 text-xs font-medium text-mercury-ui-brand-primary transition hover:bg-mercury-ui-brand-primary hover:text-mercury-ui-brand-accessible-over-primary">
              {file ? "Replace PDF" : "Choose PDF"}
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>
        </div>
        {errors.attachment && (
          <p className="mt-1.5 text-xs text-mercury-ui-danger">{errors.attachment}</p>
        )}
        {errors.commentOrFile && (
          <p className="mt-1.5 text-xs text-mercury-ui-danger">
            {errors.commentOrFile}
          </p>
        )}
      </div>

      <div className="mt-8 flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-mercury-ui-brand-primary px-8 py-3.5 text-sm font-semibold text-mercury-ui-brand-accessible-over-primary transition hover:bg-mercury-ui-brand-light disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting...
            </>
          ) : (
            "Submit Application"
          )}
        </button>
      </div>
    </form>
  );
}
