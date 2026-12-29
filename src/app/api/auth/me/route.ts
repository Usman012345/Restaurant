import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/session";
import { getOpsStore } from "@/lib/store";
import { normalizePhone } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getUserSession();
    if (!user) {
      return NextResponse.json(
        { authenticated: false, account: null, orders: [] },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    const ops = await getOpsStore();
    const normalizedPhone = normalizePhone(user.phone);
    const account =
      ops.loyaltyAccounts.find((a) => a.id === user.accountId) ??
      ops.loyaltyAccounts.find((a) => normalizePhone(a.phone) === normalizedPhone) ??
      null;

    if (!account) {
      return NextResponse.json(
        { authenticated: false, account: null, orders: [] },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    const orders = ops.orders
      .filter(
        (order) =>
          normalizePhone(order.customer.phone) === normalizedPhone ||
          (account.email &&
            order.customer.email.toLowerCase() === account.email.toLowerCase())
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    return NextResponse.json(
      {
        authenticated: true,
        account,
        orders,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET /api/auth/me error:", error);
    return NextResponse.json(
      { error: "Failed to load user session." },
      { status: 500 }
    );
  }
}
