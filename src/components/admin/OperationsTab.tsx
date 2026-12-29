"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Award,
  Briefcase,
  Calendar,
  CreditCard,
  Gift,
  Loader2,
  Plus,
  RefreshCw,
  ShoppingBag,
  Trash2,
  Utensils,
} from "lucide-react";
import type {
  CareerRecord,
  CateringRecord,
  GiftCardRecord,
  GiftCardTheme,
  GroupOrderRecord,
  LoyaltyAccount,
  OrderRecord,
  ReservationRecord,
  RuntimeOperationsStore,
} from "@/types/site";
import {
  adjustLoyaltyPoints,
  createEmptyOperationsStore,
  deleteSubmissionEntry,
  fetchAdminSubmissions,
  formatPkr,
  issueComplimentaryGiftCard,
  parsePkrInput,
  pkrToInputValue,
  updateGiftCardRecord,
  updateSubmissionStatus,
} from "./adminApi";
import {
  ConfirmModal,
  DangerButton,
  FieldLabel,
  GhostButton,
  GoldButton,
  SectionCard,
  SelectInput,
  TextArea,
  TextInput,
} from "./AdminUi";

interface OperationsTabProps {
  brandName?: string;
  giftCardThemes: GiftCardTheme[];
  onNotify: (type: "success" | "error", message: string) => void;
}

type OpSubTab =
  | "orders"
  | "groupOrders"
  | "reservations"
  | "catering"
  | "careers"
  | "giftCards"
  | "loyalty";

type CareerRecordWithResume = CareerRecord & {
  resumeFileName?: string;
  resumeFilename?: string;
  resumeUrl?: string;
};

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function StatusPill({ status }: { status: string }) {
  const s = status.toLowerCase();
  const tone =
    s === "completed" || s === "confirmed" || s === "hired" || s === "ready"
      ? "border-[#39C769]/40 bg-[#39C769]/15 text-[#39C769]"
      : s === "cancelled" || s === "declined" || s === "archived"
        ? "border-[#FF4750]/40 bg-[#FF4750]/15 text-[#FF4750]"
        : s === "preparing" || s === "quoted" || s === "interview" || s === "seated"
          ? "border-[#D49653]/40 bg-[#D49653]/15 text-[#D49653]"
          : "border-[#81B3F9]/40 bg-[#81B3F9]/15 text-[#81B3F9]";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${tone}`}
    >
      {status}
    </span>
  );
}

export function OperationsTab({
  brandName = "Shahi Darbar",
  giftCardThemes,
  onNotify,
}: OperationsTabProps) {
  const [subTab, setSubTab] = useState<OpSubTab>("orders");
  const [store, setStore] = useState<RuntimeOperationsStore>(
    createEmptyOperationsStore()
  );
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loyaltySearch, setLoyaltySearch] = useState("");
  const [expandedLoyaltyId, setExpandedLoyaltyId] = useState<string | null>(null);
  const [pointsDrafts, setPointsDrafts] = useState<
    Record<string, { delta: string; reason: string }>
  >({});

  // Gift card balance edits & complimentary issuer
  const [balanceDrafts, setBalanceDrafts] = useState<Record<string, string>>({});
  const [newCardOpen, setNewCardOpen] = useState(false);
  const [newCardAmount, setNewCardAmount] = useState("5000");
  const [newCardRecipientName, setNewCardRecipientName] = useState("");
  const [newCardRecipientEmail, setNewCardRecipientEmail] = useState("");
  const [newCardMessage, setNewCardMessage] = useState(
    `Complimentary gift from ${brandName}`
  );
  const [newCardTheme, setNewCardTheme] = useState(
    giftCardThemes[0]?.id ?? "gift-card"
  );

  const [deleteConfirm, setDeleteConfirm] = useState<{
    type: "groupOrder" | "reservation" | "catering" | "career" | "loyalty";
    id: string;
    label: string;
  } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const next = await fetchAdminSubmissions();
      setStore(next);
      const drafts: Record<string, string> = {};
      for (const gc of next.giftCards) {
        drafts[gc.id] = pkrToInputValue(gc.balancePkr);
      }
      setBalanceDrafts(drafts);
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Failed to load operations store."
      );
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleOrderStatus(order: OrderRecord, status: string) {
    setBusyId(order.id);
    try {
      await updateSubmissionStatus("order", order.id, status);
      setStore((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === order.id ? { ...o, status: status as OrderRecord["status"] } : o
        ),
      }));
      onNotify("success", `Order #${order.orderNumber} updated to ${status}.`);
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Failed to update order status."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleReservationStatus(resv: ReservationRecord, status: string) {
    setBusyId(resv.id);
    try {
      await updateSubmissionStatus("reservation", resv.id, status);
      setStore((prev) => ({
        ...prev,
        reservations: prev.reservations.map((r) =>
          r.id === resv.id
            ? { ...r, status: status as ReservationRecord["status"] }
            : r
        ),
      }));
      onNotify("success", `Reservation ${resv.confirmationCode} set to ${status}.`);
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Failed to update reservation."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleCateringStatus(cat: CateringRecord, status: string) {
    setBusyId(cat.id);
    try {
      await updateSubmissionStatus("catering", cat.id, status);
      setStore((prev) => ({
        ...prev,
        cateringInquiries: prev.cateringInquiries.map((c) =>
          c.id === cat.id
            ? { ...c, status: status as CateringRecord["status"] }
            : c
        ),
      }));
      onNotify("success", `Catering inquiry for ${cat.contactName} set to ${status}.`);
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Failed to update catering inquiry."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleCareerStatus(app: CareerRecord, status: string) {
    setBusyId(app.id);
    try {
      await updateSubmissionStatus("career", app.id, status);
      setStore((prev) => ({
        ...prev,
        careerApplications: prev.careerApplications.map((a) =>
          a.id === app.id ? { ...a, status: status as CareerRecord["status"] } : a
        ),
      }));
      onNotify("success", `Application for ${app.applicantName} set to ${status}.`);
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Failed to update application."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteConfirm) return;
    const { type, id, label } = deleteConfirm;
    setDeleteConfirm(null);
    setBusyId(id);
    try {
      await deleteSubmissionEntry(type, id);
      setStore((prev) => ({
        ...prev,
        groupOrders:
          type === "groupOrder"
            ? prev.groupOrders.filter((g) => g.id !== id)
            : prev.groupOrders,
        reservations:
          type === "reservation"
            ? prev.reservations.filter((r) => r.id !== id)
            : prev.reservations,
        cateringInquiries:
          type === "catering"
            ? prev.cateringInquiries.filter((c) => c.id !== id)
            : prev.cateringInquiries,
        careerApplications:
          type === "career"
            ? prev.careerApplications.filter((a) => a.id !== id)
            : prev.careerApplications,
        loyaltyAccounts:
          type === "loyalty"
            ? prev.loyaltyAccounts.filter((l) => l.id !== id)
            : prev.loyaltyAccounts,
      }));
      onNotify("success", `Deleted ${label}.`);
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Failed to delete entry."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleGiftCardPatch(
    gc: GiftCardRecord,
    updates: { balancePkr?: number; active?: boolean }
  ) {
    setBusyId(gc.id);
    try {
      const updated = await updateGiftCardRecord({ id: gc.id, ...updates });
      setStore((prev) => ({
        ...prev,
        giftCards: prev.giftCards.map((card) =>
          card.id === gc.id
            ? updated ?? {
                ...card,
                balancePkr: updates.balancePkr ?? card.balancePkr,
                active: updates.active ?? card.active,
              }
            : card
        ),
      }));
      onNotify("success", `Updated gift card ${gc.code}.`);
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Failed to update gift card."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleIssueComplimentaryCard(e: React.FormEvent) {
    e.preventDefault();
    const amountPkr = parsePkrInput(newCardAmount);
    if (amountPkr <= 0 || !newCardRecipientName.trim() || !newCardRecipientEmail.trim()) {
      onNotify("error", "Enter recipient name, email, and a positive PKR amount.");
      return;
    }

    setBusyId("new-gift-card");
    try {
      const created = await issueComplimentaryGiftCard({
        amountPkr,
        recipientName: newCardRecipientName.trim(),
        recipientEmail: newCardRecipientEmail.trim(),
        themeId: newCardTheme,
        message: newCardMessage.trim(),
      });
      if (created) {
        setStore((prev) => ({
          ...prev,
          giftCards: [created, ...prev.giftCards],
        }));
        setBalanceDrafts((prev) => ({
          ...prev,
          [created.id]: pkrToInputValue(created.balancePkr),
        }));
      } else {
        await loadData();
      }
      setNewCardOpen(false);
      setNewCardRecipientName("");
      setNewCardRecipientEmail("");
      onNotify("success", "Issued complimentary gift card.");
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Failed to issue gift card."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleGroupOrderStatus(grp: GroupOrderRecord, status: string) {
    setBusyId(grp.id);
    try {
      await updateSubmissionStatus("groupOrder", grp.id, status);
      setStore((prev) => ({
        ...prev,
        groupOrders: prev.groupOrders.map((g) =>
          g.id === grp.id
            ? { ...g, status: status as GroupOrderRecord["status"] }
            : g
        ),
      }));
      onNotify("success", `Group order ${grp.shareCode} updated to ${status}.`);
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Failed to update group order."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleAdjustLoyalty(acc: LoyaltyAccount) {
    const draft = pointsDrafts[acc.id] ?? { delta: "", reason: "" };
    const delta = Number.parseInt(draft.delta, 10);
    if (!Number.isFinite(delta) || delta === 0) {
      onNotify("error", "Enter a non-zero integer points adjustment (e.g. 250 or -100).");
      return;
    }

    setBusyId(acc.id);
    try {
      const updated = await adjustLoyaltyPoints(
        acc.id,
        delta,
        draft.reason.trim() || "Admin points adjustment"
      );
      if (updated) {
        setStore((prev) => ({
          ...prev,
          loyaltyAccounts: prev.loyaltyAccounts.map((l) =>
            l.id === acc.id ? updated : l
          ),
        }));
      } else {
        await loadData();
      }
      setPointsDrafts((prev) => ({ ...prev, [acc.id]: { delta: "", reason: "" } }));
      onNotify("success", `Adjusted ${acc.name || acc.phone} by ${delta} pts.`);
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Failed to adjust loyalty points."
      );
    } finally {
      setBusyId(null);
    }
  }

  const filteredLoyalty = useMemo(() => {
    const q = loyaltySearch.trim().toLowerCase();
    if (!q) return store.loyaltyAccounts;
    return store.loyaltyAccounts.filter(
      (acc) =>
        (acc.name ?? "").toLowerCase().includes(q) ||
        acc.phone.toLowerCase().includes(q) ||
        (acc.email ?? "").toLowerCase().includes(q)
    );
  }, [store.loyaltyAccounts, loyaltySearch]);

  const SUBTABS: {
    id: OpSubTab;
    label: string;
    count: number;
    icon: React.ReactNode;
  }[] = [
    {
      id: "orders",
      label: "Orders",
      count: store.orders.length,
      icon: <ShoppingBag className="h-3.5 w-3.5" />,
    },
    {
      id: "groupOrders",
      label: "Group Orders",
      count: store.groupOrders.length,
      icon: <Utensils className="h-3.5 w-3.5" />,
    },
    {
      id: "reservations",
      label: "Reservations",
      count: store.reservations.length,
      icon: <Calendar className="h-3.5 w-3.5" />,
    },
    {
      id: "catering",
      label: "Catering Inquiries",
      count: store.cateringInquiries.length,
      icon: <Utensils className="h-3.5 w-3.5" />,
    },
    {
      id: "careers",
      label: "Career Applications",
      count: store.careerApplications.length,
      icon: <Briefcase className="h-3.5 w-3.5" />,
    },
    {
      id: "giftCards",
      label: "Gift Cards",
      count: store.giftCards.length,
      icon: <Gift className="h-3.5 w-3.5" />,
    },
    {
      id: "loyalty",
      label: "Loyalty Members",
      count: store.loyaltyAccounts.length,
      icon: <Award className="h-3.5 w-3.5" />,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#1A1A1A] p-3">
        <div className="flex flex-wrap gap-2">
          {SUBTABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-[10px] px-3 py-2 text-xs font-semibold transition-colors ${
                subTab === t.id
                  ? "bg-[#D49653] text-[#1A1A1A]"
                  : "bg-[#0D0D0D] text-[#D6D6D6] hover:text-white"
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                  subTab === t.id
                    ? "bg-[#1A1A1A]/20 text-[#1A1A1A]"
                    : "bg-white/10 text-[#AAAAAA]"
                }`}
              >
                {t.count}
              </span>
            </button>
          ))}
        </div>
        <GhostButton onClick={() => void loadData()} disabled={loading}>
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </GhostButton>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-white/10 bg-[#1A1A1A] py-16">
          <Loader2 className="h-6 w-6 animate-spin text-[#D49653]" />
          <span className="ml-3 text-sm text-[#AAAAAA]">
            Loading live operational records...
          </span>
        </div>
      ) : null}

      {/* ORDERS */}
      {!loading && subTab === "orders" ? (
        <SectionCard
          title={`Online Orders (${store.orders.length})`}
          description="Track kitchen progression from initial receipt through completion."
        >
          {store.orders.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#AAAAAA]">
              No online orders recorded yet.
            </p>
          ) : (
            <div className="space-y-4">
              {store.orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-xl border border-white/10 bg-[#0D0D0D] p-4"
                >
                  <div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-3 sm:flex-row sm:items-center">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-display text-lg text-[#D49653]">
                        #{order.orderNumber}
                      </span>
                      <StatusPill status={order.status} />
                      <span className="rounded-md bg-white/5 px-2 py-0.5 text-xs capitalize text-[#D6D6D6]">
                        {order.locationSlug} • {order.fulfillment}
                      </span>
                      <span className="text-xs text-[#AAAAAA]">
                        {formatTimestamp(order.createdAt)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={order.status}
                        disabled={busyId === order.id}
                        onChange={(e) => void handleOrderStatus(order, e.target.value)}
                        className="rounded-lg border border-white/15 bg-[#1A1A1A] px-3 py-1.5 text-xs font-medium text-white focus:border-[#D49653] focus:outline-none"
                      >
                        <option value="received">Pending / Received</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="preparing">Preparing</option>
                        <option value="ready">Ready</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>

                  <div className="mt-3 grid gap-4 md:grid-cols-3">
                    <div className="text-xs text-[#D6D6D6]">
                      <div className="font-semibold text-white">
                        {order.customer.name}
                      </div>
                      <div className="mt-0.5">{order.customer.phone}</div>
                      <div>{order.customer.email}</div>
                      {order.customer.deliveryAddress ? (
                        <div className="mt-1 text-[#AAAAAA]">
                          Delivery: {order.customer.deliveryAddress}
                        </div>
                      ) : null}
                    </div>
                    <div className="space-y-1 text-xs text-[#D6D6D6]">
                      {order.items.map((it) => (
                        <div key={it.id} className="flex justify-between gap-2">
                          <span>
                            {it.quantity}× {it.name}
                          </span>
                          <span className="tabular-nums text-[#AAAAAA]">
                            {formatPkr(it.unitPricePkr * it.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="text-right text-xs tabular-nums">
                      <div className="text-[#AAAAAA]">
                        Subtotal {formatPkr(order.subtotalPkr)} • Tax{" "}
                        {formatPkr(order.taxPkr)} • Tip{" "}
                        {formatPkr(order.tipPkr)}
                      </div>
                      <div className="mt-1 text-base font-semibold text-white">
                        Total {formatPkr(order.totalPkr)}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#D49653]">
                        Payment: {order.paymentMethod} • +{order.pointsEarned} pts
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      ) : null}

      {/* GROUP ORDERS */}
      {!loading && subTab === "groupOrders" ? (
        <SectionCard
          title={`Group Orders (${store.groupOrders.length})`}
          description="Monitor shared group order carts, participants, spending limits, and lock/submit status."
        >
          {store.groupOrders.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#AAAAAA]">
              No group orders created yet.
            </p>
          ) : (
            <div className="space-y-3">
              {store.groupOrders.map((grp) => (
                <div
                  key={grp.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#0D0D0D] p-4 lg:flex-row lg:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#D49653]">
                        {grp.shareCode}
                      </span>
                      <StatusPill status={grp.status} />
                      <span className="text-sm font-semibold text-white">
                        Host: {grp.hostName}
                      </span>
                      <span className="text-xs capitalize text-[#AAAAAA]">
                        • {grp.locationSlug} • {grp.fulfillment} •{" "}
                        {grp.participants.length} participant
                        {grp.participants.length === 1 ? "" : "s"}
                      </span>
                    </div>
                    <div className="text-xs text-[#D6D6D6]">
                      {grp.hostEmail ? `${grp.hostEmail} • ` : ""}
                      Spend limit:{" "}
                      {grp.spendingLimitPkr
                        ? `${formatPkr(grp.spendingLimitPkr)} / person`
                        : "No limit"}{" "}
                      • Expires: {formatTimestamp(grp.expiresAt)}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={grp.status}
                      disabled={busyId === grp.id}
                      onChange={(e) =>
                        void handleGroupOrderStatus(grp, e.target.value)
                      }
                      className="rounded-lg border border-white/15 bg-[#1A1A1A] px-3 py-1.5 text-xs font-medium text-white focus:border-[#D49653] focus:outline-none"
                    >
                      <option value="open">Open</option>
                      <option value="locked">Locked</option>
                      <option value="submitted">Submitted</option>
                    </select>
                    <DangerButton
                      disabled={busyId === grp.id}
                      onClick={() =>
                        setDeleteConfirm({
                          type: "groupOrder",
                          id: grp.id,
                          label: `group order ${grp.shareCode}`,
                        })
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </DangerButton>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      ) : null}

      {/* RESERVATIONS */}
      {!loading && subTab === "reservations" ? (
        <SectionCard title={`Table Reservations (${store.reservations.length})`}>
          {store.reservations.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#AAAAAA]">
              No reservations found.
            </p>
          ) : (
            <div className="space-y-3">
              {store.reservations.map((resv) => (
                <div
                  key={resv.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#0D0D0D] p-4 lg:flex-row lg:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#D49653]">
                        {resv.confirmationCode}
                      </span>
                      <StatusPill status={resv.status} />
                      <span className="text-sm font-semibold text-white">
                        {resv.guestName}
                      </span>
                      <span className="text-xs capitalize text-[#AAAAAA]">
                        • {resv.locationSlug} • Party of {resv.partySize}
                      </span>
                    </div>
                    <div className="text-xs text-[#D6D6D6]">
                      {resv.date} at {resv.time} — {resv.guestPhone} •{" "}
                      {resv.guestEmail}
                    </div>
                    {resv.occasion || resv.specialRequests ? (
                      <div className="text-xs text-[#AAAAAA]">
                        {resv.occasion ? `Occasion: ${resv.occasion}. ` : ""}
                        {resv.specialRequests}
                      </div>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={resv.status}
                      disabled={busyId === resv.id}
                      onChange={(e) =>
                        void handleReservationStatus(resv, e.target.value)
                      }
                      className="rounded-lg border border-white/15 bg-[#1A1A1A] px-3 py-1.5 text-xs font-medium text-white focus:border-[#D49653] focus:outline-none"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="seated">Seated</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Declined / Cancelled</option>
                    </select>
                    <DangerButton
                      disabled={busyId === resv.id}
                      onClick={() =>
                        setDeleteConfirm({
                          type: "reservation",
                          id: resv.id,
                          label: `reservation ${resv.confirmationCode}`,
                        })
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </DangerButton>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      ) : null}

      {/* CATERING INQUIRIES */}
      {!loading && subTab === "catering" ? (
        <SectionCard title={`Catering Inquiries (${store.cateringInquiries.length})`}>
          {store.cateringInquiries.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#AAAAAA]">
              No catering inquiries submitted yet.
            </p>
          ) : (
            <div className="space-y-3">
              {store.cateringInquiries.map((cat) => (
                <div
                  key={cat.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#0D0D0D] p-4 lg:flex-row lg:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill status={cat.status} />
                      <span className="text-sm font-semibold text-white">
                        {cat.contactName}
                      </span>
                      {cat.companyName ? (
                        <span className="text-xs text-[#D49653]">
                          ({cat.companyName})
                        </span>
                      ) : null}
                      <span className="text-xs capitalize text-[#AAAAAA]">
                        • {cat.locationSlug} • {cat.fulfillment} • {cat.guestRange}
                      </span>
                    </div>
                    <div className="text-xs text-[#D6D6D6]">
                      Event: {cat.eventDate}{" "}
                      {cat.eventTime ? `at ${cat.eventTime}` : ""} —{" "}
                      {cat.contactPhone} • {cat.contactEmail}
                    </div>
                    {cat.notes ? (
                      <div className="text-xs text-[#AAAAAA]">{cat.notes}</div>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={cat.status}
                      disabled={busyId === cat.id}
                      onChange={(e) =>
                        void handleCateringStatus(cat, e.target.value)
                      }
                      className="rounded-lg border border-white/15 bg-[#1A1A1A] px-3 py-1.5 text-xs font-medium text-white focus:border-[#D49653] focus:outline-none"
                    >
                      <option value="new">Pending / New</option>
                      <option value="contacted">Contacted</option>
                      <option value="quoted">Quoted</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="archived">Declined / Archived</option>
                    </select>
                    <DangerButton
                      disabled={busyId === cat.id}
                      onClick={() =>
                        setDeleteConfirm({
                          type: "catering",
                          id: cat.id,
                          label: `catering inquiry from ${cat.contactName}`,
                        })
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </DangerButton>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      ) : null}

      {/* CAREER APPLICATIONS */}
      {!loading && subTab === "careers" ? (
        <SectionCard title={`Career Applications (${store.careerApplications.length})`}>
          {store.careerApplications.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#AAAAAA]">
              No career applications submitted yet.
            </p>
          ) : (
            <div className="space-y-3">
              {store.careerApplications.map((app) => {
                const typedApp = app as CareerRecordWithResume;
                const resumeName =
                  typedApp.resumeFileName ?? typedApp.resumeFilename;
                return (
                  <div
                    key={app.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#0D0D0D] p-4 lg:flex-row lg:items-start"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusPill status={app.status} />
                        <span className="text-sm font-semibold text-white">
                          {app.applicantName}
                        </span>
                        <span className="rounded-md bg-[#D49653]/15 px-2 py-0.5 text-xs font-medium text-[#D49653]">
                          {app.position}
                        </span>
                        <span className="text-xs capitalize text-[#AAAAAA]">
                          • {app.locationSlug}
                        </span>
                      </div>
                      <div className="text-xs text-[#D6D6D6]">
                        {app.applicantPhone} • {app.applicantEmail} • Availability:{" "}
                        {app.availability}
                      </div>
                      <p className="text-xs leading-relaxed text-[#AAAAAA]">
                        {app.experienceSummary}
                      </p>
                      {resumeName ? (
                        <div className="text-xs font-medium text-[#81B3F9]">
                          Resume File: {resumeName}
                        </div>
                      ) : null}
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <select
                        value={app.status}
                        disabled={busyId === app.id}
                        onChange={(e) =>
                          void handleCareerStatus(app, e.target.value)
                        }
                        className="rounded-lg border border-white/15 bg-[#1A1A1A] px-3 py-1.5 text-xs font-medium text-white focus:border-[#D49653] focus:outline-none"
                      >
                        <option value="new">New</option>
                        <option value="reviewing">Reviewing</option>
                        <option value="interview">Interview</option>
                        <option value="hired">Hired</option>
                        <option value="archived">Archived</option>
                      </select>
                      <DangerButton
                        disabled={busyId === app.id}
                        onClick={() =>
                          setDeleteConfirm({
                            type: "career",
                            id: app.id,
                            label: `application from ${app.applicantName}`,
                          })
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </DangerButton>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </SectionCard>
      ) : null}

      {/* GIFT CARDS */}
      {!loading && subTab === "giftCards" ? (
        <div className="space-y-6">
          <SectionCard
            title={`Gift Cards Ledger (${store.giftCards.length})`}
            description="Adjust remaining balances, toggle card status, or issue complimentary gift cards."
            actions={
              <GoldButton onClick={() => setNewCardOpen((prev) => !prev)}>
                <Plus className="h-4 w-4" />
                Issue Complimentary Card
              </GoldButton>
            }
          >
            {newCardOpen ? (
              <form
                onSubmit={(e) => void handleIssueComplimentaryCard(e)}
                className="mb-6 space-y-4 rounded-xl border border-[#D49653]/35 bg-[#0D0D0D] p-5"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-[#D49653]">
                  <CreditCard className="h-4 w-4" />
                  Issue Complimentary Gift Card
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <FieldLabel label="Recipient Name">
                    <TextInput
                      value={newCardRecipientName}
                      onChange={setNewCardRecipientName}
                      placeholder="Ayesha Khan"
                    />
                  </FieldLabel>
                  <FieldLabel label="Recipient Email">
                    <TextInput
                      type="email"
                      value={newCardRecipientEmail}
                      onChange={setNewCardRecipientEmail}
                      placeholder="ayesha@example.com"
                    />
                  </FieldLabel>
                  <FieldLabel label="Amount (PKR)">
                    <TextInput
                      type="number"
                      step="100"
                      min="500"
                      value={newCardAmount}
                      onChange={setNewCardAmount}
                    />
                  </FieldLabel>
                  <FieldLabel label="Card Theme">
                    <SelectInput
                      value={newCardTheme}
                      onChange={setNewCardTheme}
                      options={
                        giftCardThemes.length > 0
                          ? giftCardThemes.map((t) => ({
                              value: t.id,
                              label: t.name,
                            }))
                          : [
                              { value: "gift-card", label: "Classic Darbar Gold" },
                              { value: "happy-birthday", label: "Happy Birthday" },
                              { value: "happy-holidays", label: "Eid & Festivities" },
                              { value: "thank-you", label: "Shukriya" },
                            ]
                      }
                    />
                  </FieldLabel>
                  <div className="md:col-span-2">
                    <FieldLabel label="Personal Message">
                      <TextArea
                        rows={2}
                        value={newCardMessage}
                        onChange={setNewCardMessage}
                      />
                    </FieldLabel>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <GhostButton onClick={() => setNewCardOpen(false)}>
                    Cancel
                  </GhostButton>
                  <GoldButton type="submit" disabled={busyId === "new-gift-card"}>
                    {busyId === "new-gift-card" ? "Issuing..." : "Issue Gift Card"}
                  </GoldButton>
                </div>
              </form>
            ) : null}

            {store.giftCards.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#AAAAAA]">
                No gift cards issued yet.
              </p>
            ) : (
              <div className="space-y-3">
                {store.giftCards.map((gc) => (
                  <div
                    key={gc.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#0D0D0D] p-4 lg:flex-row lg:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-sm font-semibold tracking-wider text-[#D49653]">
                          {gc.code}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            gc.active
                              ? "bg-[#39C769]/15 text-[#39C769]"
                              : "bg-[#FF4750]/15 text-[#FF4750]"
                          }`}
                        >
                          {gc.active ? "Active" : "Inactive"}
                        </span>
                        <span className="text-xs text-[#AAAAAA]">
                          Initial: {formatPkr(gc.initialAmountPkr)}
                        </span>
                      </div>
                      <div className="text-xs text-[#D6D6D6]">
                        To: <span className="text-white">{gc.recipientName}</span> (
                        {gc.recipientEmail}) • From: {gc.purchaserName}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-[#AAAAAA]">Balance Rs.</span>
                        <input
                          type="number"
                          step="50"
                          min="0"
                          value={
                            balanceDrafts[gc.id] ??
                            pkrToInputValue(gc.balancePkr)
                          }
                          onChange={(e) =>
                            setBalanceDrafts((prev) => ({
                              ...prev,
                              [gc.id]: e.target.value,
                            }))
                          }
                          className="w-24 rounded-lg border border-white/15 bg-[#1A1A1A] px-2.5 py-1.5 text-xs tabular-nums text-white focus:border-[#D49653] focus:outline-none"
                        />
                        <GhostButton
                          disabled={busyId === gc.id}
                          onClick={() =>
                            void handleGiftCardPatch(gc, {
                              balancePkr: parsePkrInput(
                                balanceDrafts[gc.id] ?? "0"
                              ),
                            })
                          }
                        >
                          Save Balance
                        </GhostButton>
                      </div>
                      <button
                        type="button"
                        disabled={busyId === gc.id}
                        onClick={() =>
                          void handleGiftCardPatch(gc, { active: !gc.active })
                        }
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          gc.active
                            ? "border-[#FF4750]/40 bg-[#FF4750]/10 text-[#FF4750] hover:bg-[#FF4750]/20"
                            : "border-[#39C769]/40 bg-[#39C769]/10 text-[#39C769] hover:bg-[#39C769]/20"
                        }`}
                      >
                        {gc.active ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      ) : null}

      {/* LOYALTY MEMBERS */}
      {!loading && subTab === "loyalty" ? (
        <SectionCard
          title={`Rewards Members (${store.loyaltyAccounts.length})`}
          description="Inspect guest point balances, lifetime points, and transaction history."
        >
          <div className="mb-4 max-w-md">
            <TextInput
              value={loyaltySearch}
              onChange={setLoyaltySearch}
              placeholder="Search by name, phone, or email..."
            />
          </div>

          {filteredLoyalty.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#AAAAAA]">
              No loyalty members found.
            </p>
          ) : (
            <div className="space-y-3">
              {filteredLoyalty.map((acc) => {
                const expanded = expandedLoyaltyId === acc.id;
                return (
                  <div
                    key={acc.id}
                    className="rounded-xl border border-white/10 bg-[#0D0D0D] p-4"
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div>
                        <div className="text-sm font-semibold text-white">
                          {acc.name || "Rewards Guest"}
                        </div>
                        <div className="text-xs text-[#AAAAAA]">
                          {acc.phone} {acc.email ? `• ${acc.email}` : ""}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right tabular-nums">
                          <div className="text-base font-semibold text-[#D49653]">
                            {acc.pointsBalance.toLocaleString()} pts
                          </div>
                          <div className="text-[11px] text-[#AAAAAA]">
                            Lifetime: {acc.lifetimePoints.toLocaleString()} pts
                          </div>
                        </div>
                        <GhostButton
                          onClick={() =>
                            setExpandedLoyaltyId(expanded ? null : acc.id)
                          }
                        >
                          {expanded
                            ? "Hide Ledger"
                            : `History (${acc.transactions.length})`}
                        </GhostButton>
                        <DangerButton
                          disabled={busyId === acc.id}
                          onClick={() =>
                            setDeleteConfirm({
                              type: "loyalty",
                              id: acc.id,
                              label: `loyalty account ${acc.name || acc.phone}`,
                            })
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </DangerButton>
                      </div>
                    </div>

                    {/* Admin Points Adjustment Bar */}
                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                      <input
                        type="number"
                        placeholder="Points +/- (e.g. 250)"
                        value={pointsDrafts[acc.id]?.delta ?? ""}
                        onChange={(e) =>
                          setPointsDrafts((prev) => ({
                            ...prev,
                            [acc.id]: {
                              delta: e.target.value,
                              reason: prev[acc.id]?.reason ?? "",
                            },
                          }))
                        }
                        className="w-40 rounded-lg border border-white/15 bg-[#1A1A1A] px-2.5 py-1.5 text-xs text-white focus:border-[#D49653] focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Adjustment note (optional)"
                        value={pointsDrafts[acc.id]?.reason ?? ""}
                        onChange={(e) =>
                          setPointsDrafts((prev) => ({
                            ...prev,
                            [acc.id]: {
                              delta: prev[acc.id]?.delta ?? "",
                              reason: e.target.value,
                            },
                          }))
                        }
                        className="min-w-[180px] flex-1 rounded-lg border border-white/15 bg-[#1A1A1A] px-2.5 py-1.5 text-xs text-white focus:border-[#D49653] focus:outline-none"
                      />
                      <GoldButton
                        disabled={busyId === acc.id}
                        onClick={() => void handleAdjustLoyalty(acc)}
                      >
                        Adjust Points
                      </GoldButton>
                    </div>

                    {expanded ? (
                      <div className="mt-4 space-y-1.5 border-t border-white/10 pt-3">
                        {acc.transactions.length === 0 ? (
                          <div className="text-xs text-[#AAAAAA]">
                            No point transactions recorded.
                          </div>
                        ) : (
                          acc.transactions.map((tx) => (
                            <div
                              key={tx.id}
                              className="flex items-center justify-between text-xs"
                            >
                              <span className="text-[#D6D6D6]">
                                <span className="mr-2 rounded bg-white/10 px-1.5 py-0.5 text-[10px] uppercase text-[#AAAAAA]">
                                  {tx.type}
                                </span>
                                {tx.description}
                              </span>
                              <span
                                className={`tabular-nums font-medium ${
                                  tx.points >= 0
                                    ? "text-[#39C769]"
                                    : "text-[#FFA166]"
                                }`}
                              >
                                {tx.points >= 0 ? `+${tx.points}` : tx.points} pts
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </SectionCard>
      ) : null}

      <ConfirmModal
        open={Boolean(deleteConfirm)}
        title="Delete Record"
        message={`Permanently delete ${deleteConfirm?.label ?? "this record"}? This action cannot be undone.`}
        confirmLabel="Delete"
        onCancel={() => setDeleteConfirm(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
