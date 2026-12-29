import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { mutateOpsStore } from "@/lib/store";
import {
  careerSchema,
  formatZodError,
  normalizePhone,
  validatePdfResumeFile,
} from "@/lib/validation";
import type { CareerRecord } from "@/types/site";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") || "";
    let rawFields: Record<string, unknown> = {};
    let resumeMeta:
      | { fileName: string; mimeType: string; sizeBytes: number }
      | undefined;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const getString = (key: string): string => {
        const val = formData.get(key);
        return typeof val === "string" ? val : "";
      };

      rawFields = {
        locationSlug: getString("locationSlug"),
        position: getString("position"),
        applicantName: getString("applicantName"),
        applicantEmail: getString("applicantEmail"),
        applicantPhone: getString("applicantPhone"),
        availability: getString("availability"),
        experienceSummary:
          getString("experienceSummary") || getString("comment") || "",
      };

      const fileEntry = formData.get("resume") ?? formData.get("file");
      if (fileEntry instanceof File && fileEntry.size > 0) {
        const fileCheck = validatePdfResumeFile(fileEntry);
        if (!fileCheck.valid) {
          return NextResponse.json({ error: fileCheck.error }, { status: 400 });
        }
        resumeMeta = {
          fileName: fileCheck.fileName,
          mimeType: fileCheck.mimeType,
          sizeBytes: fileCheck.sizeBytes,
        };
      } else if (typeof fileEntry === "string" && fileEntry.trim().length > 0) {
        if (!fileEntry.trim().toLowerCase().endsWith(".pdf")) {
          return NextResponse.json(
            { error: "Resume must be a PDF file (.pdf)." },
            { status: 400 }
          );
        }
        resumeMeta = {
          fileName: fileEntry.trim(),
          mimeType: "application/pdf",
          sizeBytes: 0,
        };
      }
    } else {
      const body = (await request.json().catch(() => null)) as Record<
        string,
        unknown
      > | null;
      if (!body) {
        return NextResponse.json(
          { error: "Invalid request body." },
          { status: 400 }
        );
      }

      rawFields = {
        locationSlug: body.locationSlug,
        position: body.position,
        applicantName: body.applicantName,
        applicantEmail: body.applicantEmail,
        applicantPhone: body.applicantPhone,
        availability: body.availability,
        experienceSummary:
          typeof body.experienceSummary === "string"
            ? body.experienceSummary
            : typeof body.comment === "string"
              ? body.comment
              : "",
      };

      if (typeof body.resumeFileName === "string" && body.resumeFileName.trim()) {
        const fileName = body.resumeFileName.trim();
        const mime =
          typeof body.resumeMimeType === "string"
            ? body.resumeMimeType.toLowerCase()
            : "application/pdf";
        if (
          !fileName.toLowerCase().endsWith(".pdf") ||
          (mime !== "application/pdf" && mime !== "application/x-pdf")
        ) {
          return NextResponse.json(
            { error: "Resume must be a valid PDF file (.pdf)." },
            { status: 400 }
          );
        }
        resumeMeta = {
          fileName,
          mimeType: mime,
          sizeBytes:
            typeof body.resumeSizeBytes === "number" ? body.resumeSizeBytes : 0,
        };
      }
    }

    const parsed = careerSchema.safeParse(rawFields);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }

    const data = parsed.data;
    const trimmedSummary = data.experienceSummary.trim();

    if (!resumeMeta && trimmedSummary.length < 5) {
      return NextResponse.json(
        {
          error:
            "Please upload a PDF resume or include at least a brief experience summary/comment.",
        },
        { status: 400 }
      );
    }

    const summaryWithMeta = resumeMeta
      ? `${trimmedSummary ? `${trimmedSummary}\n\n` : ""}[Resume PDF: ${resumeMeta.fileName}${resumeMeta.sizeBytes > 0 ? ` (${Math.max(1, Math.round(resumeMeta.sizeBytes / 1024))} KB)` : ""}]`
      : trimmedSummary;

    const application = await mutateOpsStore((ops) => {
      const record: CareerRecord = {
        id: crypto.randomUUID(),
        locationSlug: data.locationSlug,
        position: data.position,
        applicantName: data.applicantName,
        applicantEmail: data.applicantEmail,
        applicantPhone: normalizePhone(data.applicantPhone),
        availability: data.availability,
        experienceSummary: summaryWithMeta,
        status: "new",
        createdAt: new Date().toISOString(),
      };
      ops.careerApplications.unshift(record);
      return record;
    });

    return NextResponse.json(
      {
        application,
        resume: resumeMeta ?? null,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/careers error:", error);
    return NextResponse.json(
      { error: "Failed to submit career application." },
      { status: 500 }
    );
  }
}
