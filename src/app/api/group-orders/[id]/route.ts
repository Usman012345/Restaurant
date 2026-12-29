import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  PricingError,
  areCartItemsMergeable,
  formatPkr,
  resolveMenuItemSelection,
} from "@/lib/pricing";
import { getMenuConfig, getOpsStore, mutateOpsStore } from "@/lib/store";
import { formatZodError, groupOrderAddItemSchema } from "@/lib/validation";
import type { GroupOrderRecord } from "@/types/site";

export const dynamic = "force-dynamic";

class GroupOrderError extends Error {
  readonly status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

function summarizeGroupOrder(groupOrder: GroupOrderRecord) {
  let subtotalPkr = 0;
  let itemCount = 0;

  const participantTotals = groupOrder.participants.map((p) => {
    const pSubtotal = p.items.reduce(
      (sum, item) => sum + item.unitPricePkr * item.quantity,
      0
    );
    const pCount = p.items.reduce((sum, item) => sum + item.quantity, 0);
    subtotalPkr += pSubtotal;
    itemCount += pCount;
    return {
      participantId: p.id,
      name: p.name,
      subtotalPkr: pSubtotal,
      itemCount: pCount,
    };
  });

  return {
    subtotalPkr,
    itemCount,
    participantCount: groupOrder.participants.length,
    participantTotals,
  };
}

function findGroupOrder(
  groupOrders: GroupOrderRecord[],
  idOrCode: string
): GroupOrderRecord | undefined {
  const normalized = idOrCode.trim().toUpperCase();
  return groupOrders.find(
    (g) => g.id === idOrCode || g.shareCode.toUpperCase() === normalized
  );
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const ops = await getOpsStore();
    const groupOrder = findGroupOrder(ops.groupOrders, id);
    if (!groupOrder) {
      return NextResponse.json(
        { error: "Group order not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        groupOrder,
        summary: summarizeGroupOrder(groupOrder),
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET /api/group-orders/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to load group order." },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => null);

    // Support join-only payload if no menuItemId provided
    if (
      body &&
      typeof body === "object" &&
      !("menuItemId" in body) &&
      "participantName" in body
    ) {
      const joinSchema = z.object({
        participantName: z.string().trim().min(1).max(80),
      });
      const parsedJoin = joinSchema.safeParse(body);
      if (!parsedJoin.success) {
        return NextResponse.json(formatZodError(parsedJoin.error), {
          status: 400,
        });
      }

      const updated = await mutateOpsStore((ops) => {
        const groupOrder = findGroupOrder(ops.groupOrders, id);
        if (!groupOrder) {
          throw new GroupOrderError("Group order not found.", 404);
        }
        if (groupOrder.status !== "open") {
          throw new GroupOrderError(
            `This group order is ${groupOrder.status}.`,
            400
          );
        }

        let participant = groupOrder.participants.find(
          (p) =>
            p.name.toLowerCase() ===
            parsedJoin.data.participantName.toLowerCase()
        );
        if (!participant) {
          participant = {
            id: crypto.randomUUID(),
            name: parsedJoin.data.participantName,
            joinedAt: new Date().toISOString(),
            items: [],
          };
          groupOrder.participants.push(participant);
        }

        return { groupOrder, participant };
      });

      return NextResponse.json(
        {
          groupOrder: updated.groupOrder,
          participant: updated.participant,
          summary: summarizeGroupOrder(updated.groupOrder),
        },
        { status: 200 }
      );
    }

    const parsed = groupOrderAddItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }

    const data = parsed.data;
    const menuConfig = await getMenuConfig();

    const updated = await mutateOpsStore((ops) => {
      const groupOrder = findGroupOrder(ops.groupOrders, id);
      if (!groupOrder) {
        throw new GroupOrderError("Group order not found.", 404);
      }
      if (groupOrder.status !== "open") {
        throw new GroupOrderError(
          `Group order is currently ${groupOrder.status} and cannot accept new items.`,
          400
        );
      }
      if (Date.now() > new Date(groupOrder.expiresAt).getTime()) {
        groupOrder.status = "locked";
        throw new GroupOrderError("This group order has closed.", 400);
      }

      const resolvedItem = resolveMenuItemSelection({
        menuConfig,
        menuItemId: data.menuItemId,
        locationSlug: groupOrder.locationSlug,
        quantity: data.quantity,
        rawModifiers: data.selectedModifiers,
        specialInstructions: data.specialInstructions,
        addedByName: data.participantName,
      });

      let participant = data.participantId
        ? groupOrder.participants.find((p) => p.id === data.participantId)
        : groupOrder.participants.find(
            (p) =>
              p.name.toLowerCase() === data.participantName.toLowerCase()
          );

      if (!participant) {
        participant = {
          id: crypto.randomUUID(),
          name: data.participantName,
          joinedAt: new Date().toISOString(),
          items: [],
        };
        groupOrder.participants.push(participant);
      }

      if (typeof groupOrder.spendingLimitPkr === "number") {
        const currentParticipantSubtotal = participant.items.reduce(
          (sum, item) => sum + item.unitPricePkr * item.quantity,
          0
        );
        const additionPkr = resolvedItem.unitPricePkr * resolvedItem.quantity;
        if (currentParticipantSubtotal + additionPkr > groupOrder.spendingLimitPkr) {
          throw new GroupOrderError(
            `Adding this item exceeds the host's ${formatPkr(groupOrder.spendingLimitPkr)} per-person spending limit.`,
            400
          );
        }
      }

      const mergeIdx = participant.items.findIndex((existing) =>
        areCartItemsMergeable(existing, resolvedItem)
      );
      if (mergeIdx >= 0) {
        participant.items[mergeIdx] = {
          ...participant.items[mergeIdx],
          quantity: Math.min(
            99,
            participant.items[mergeIdx].quantity + resolvedItem.quantity
          ),
        };
      } else {
        participant.items.push(resolvedItem);
      }

      return { groupOrder, participant };
    });

    return NextResponse.json(
      {
        groupOrder: updated.groupOrder,
        participant: updated.participant,
        summary: summarizeGroupOrder(updated.groupOrder),
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof PricingError || error instanceof GroupOrderError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("POST /api/group-orders/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to add item to group order." },
      { status: 500 }
    );
  }
}

const groupOrderPatchSchema = z.object({
  status: z.enum(["open", "locked", "submitted"]).optional(),
  removeItemId: z.string().trim().optional(),
  participantId: z.string().trim().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = groupOrderPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }

    const updated = await mutateOpsStore((ops) => {
      const groupOrder = findGroupOrder(ops.groupOrders, id);
      if (!groupOrder) {
        throw new GroupOrderError("Group order not found.", 404);
      }

      if (parsed.data.status) {
        groupOrder.status = parsed.data.status;
      }

      if (parsed.data.removeItemId) {
        for (const p of groupOrder.participants) {
          if (
            !parsed.data.participantId ||
            p.id === parsed.data.participantId
          ) {
            p.items = p.items.filter(
              (item) => item.id !== parsed.data.removeItemId
            );
          }
        }
      }

      return groupOrder;
    });

    return NextResponse.json(
      {
        groupOrder: updated,
        summary: summarizeGroupOrder(updated),
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof GroupOrderError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("PATCH /api/group-orders/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update group order." },
      { status: 500 }
    );
  }
}
