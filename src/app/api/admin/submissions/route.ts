import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/admin-auth";
import { getOpsStore, mutateOpsStore } from "@/lib/store";
import { formatZodError } from "@/lib/validation";

export const dynamic = "force-dynamic";

const submissionPatchSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("order"),
    id: z.string().trim().min(1),
    status: z.enum([
      "received",
      "confirmed",
      "preparing",
      "ready",
      "completed",
      "cancelled",
    ]),
  }),
  z.object({
    type: z.literal("groupOrder"),
    id: z.string().trim().min(1),
    status: z.enum(["open", "locked", "submitted"]),
  }),
  z.object({
    type: z.literal("reservation"),
    id: z.string().trim().min(1),
    status: z.enum(["pending", "confirmed", "seated", "completed", "cancelled"]),
  }),
  z.object({
    type: z.literal("catering"),
    id: z.string().trim().min(1),
    status: z.enum(["new", "contacted", "quoted", "confirmed", "archived"]),
  }),
  z.object({
    type: z.literal("career"),
    id: z.string().trim().min(1),
    status: z.enum(["new", "reviewing", "interview", "hired", "archived"]),
  }),
  z.object({
    type: z.literal("loyalty"),
    id: z.string().trim().min(1),
    pointsDelta: z.number().int(),
    description: z.string().trim().max(200).optional(),
  }),
]);

const submissionDeleteSchema = z.object({
  type: z.enum([
    "order",
    "groupOrder",
    "reservation",
    "catering",
    "career",
    "loyalty",
  ]),
  id: z.string().trim().min(1),
});

class SubmissionNotFoundError extends Error {
  constructor(message: string) {
    super(message);
  }
}

export async function GET() {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const ops = await getOpsStore();
    return NextResponse.json(
      {
        orders: ops.orders,
        groupOrders: ops.groupOrders,
        reservations: ops.reservations,
        cateringInquiries: ops.cateringInquiries,
        careerApplications: ops.careerApplications,
        loyaltyAccounts: ops.loyaltyAccounts,
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (error) {
    console.error("GET /api/admin/submissions error:", error);
    return NextResponse.json(
      { error: "Failed to load submissions." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const body = await request.json().catch(() => null);
    const parsed = submissionPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }

    const data = parsed.data;
    const updatedRecord = await mutateOpsStore((ops) => {
      const now = new Date().toISOString();

      if (data.type === "order") {
        const order = ops.orders.find((o) => o.id === data.id);
        if (!order) throw new SubmissionNotFoundError("Order not found.");
        order.status = data.status;
        order.updatedAt = now;
        return order;
      }

      if (data.type === "groupOrder") {
        const groupOrder = ops.groupOrders.find((g) => g.id === data.id);
        if (!groupOrder) {
          throw new SubmissionNotFoundError("Group order not found.");
        }
        groupOrder.status = data.status;
        return groupOrder;
      }

      if (data.type === "reservation") {
        const res = ops.reservations.find((r) => r.id === data.id);
        if (!res) throw new SubmissionNotFoundError("Reservation not found.");
        res.status = data.status;
        return res;
      }

      if (data.type === "catering") {
        const cat = ops.cateringInquiries.find((c) => c.id === data.id);
        if (!cat) {
          throw new SubmissionNotFoundError("Catering inquiry not found.");
        }
        cat.status = data.status;
        return cat;
      }

      if (data.type === "career") {
        const app = ops.careerApplications.find((a) => a.id === data.id);
        if (!app) {
          throw new SubmissionNotFoundError("Career application not found.");
        }
        app.status = data.status;
        return app;
      }

      const account = ops.loyaltyAccounts.find((a) => a.id === data.id);
      if (!account) {
        throw new SubmissionNotFoundError("Loyalty account not found.");
      }

      account.pointsBalance = Math.max(0, account.pointsBalance + data.pointsDelta);
      if (data.pointsDelta > 0) {
        account.lifetimePoints += data.pointsDelta;
      }
      account.transactions.unshift({
        id: crypto.randomUUID(),
        type: "adjust",
        points: data.pointsDelta,
        description: data.description || "Admin points adjustment",
        createdAt: now,
      });
      account.updatedAt = now;
      return account;
    });

    return NextResponse.json({ record: updatedRecord }, { status: 200 });
  } catch (error) {
    if (error instanceof SubmissionNotFoundError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    console.error("PATCH /api/admin/submissions error:", error);
    return NextResponse.json(
      { error: "Failed to update submission." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const url = new URL(request.url);
    const queryType = url.searchParams.get("type");
    const queryId = url.searchParams.get("id");

    const rawBody =
      queryType && queryId
        ? { type: queryType, id: queryId }
        : await request.json().catch(() => null);

    const parsed = submissionDeleteSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }

    const { type, id } = parsed.data;
    await mutateOpsStore((ops) => {
      if (type === "order") {
        const before = ops.orders.length;
        ops.orders = ops.orders.filter((o) => o.id !== id);
        if (ops.orders.length === before) {
          throw new SubmissionNotFoundError("Order not found.");
        }
      } else if (type === "groupOrder") {
        const before = ops.groupOrders.length;
        ops.groupOrders = ops.groupOrders.filter((g) => g.id !== id);
        if (ops.groupOrders.length === before) {
          throw new SubmissionNotFoundError("Group order not found.");
        }
      } else if (type === "reservation") {
        const before = ops.reservations.length;
        ops.reservations = ops.reservations.filter((r) => r.id !== id);
        if (ops.reservations.length === before) {
          throw new SubmissionNotFoundError("Reservation not found.");
        }
      } else if (type === "catering") {
        const before = ops.cateringInquiries.length;
        ops.cateringInquiries = ops.cateringInquiries.filter((c) => c.id !== id);
        if (ops.cateringInquiries.length === before) {
          throw new SubmissionNotFoundError("Catering inquiry not found.");
        }
      } else if (type === "career") {
        const before = ops.careerApplications.length;
        ops.careerApplications = ops.careerApplications.filter(
          (a) => a.id !== id
        );
        if (ops.careerApplications.length === before) {
          throw new SubmissionNotFoundError("Career application not found.");
        }
      } else {
        const before = ops.loyaltyAccounts.length;
        ops.loyaltyAccounts = ops.loyaltyAccounts.filter((a) => a.id !== id);
        if (ops.loyaltyAccounts.length === before) {
          throw new SubmissionNotFoundError("Loyalty account not found.");
        }
      }
    });

    return NextResponse.json({ deleted: true, type, id }, { status: 200 });
  } catch (error) {
    if (error instanceof SubmissionNotFoundError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    console.error("DELETE /api/admin/submissions error:", error);
    return NextResponse.json(
      { error: "Failed to delete submission." },
      { status: 500 }
    );
  }
}
