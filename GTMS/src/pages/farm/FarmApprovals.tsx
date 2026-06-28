import { useCallback, useEffect, useState } from "react";
import { Check, Search, X } from "lucide-react";
import { toast } from "react-toastify";
import { Button, Input, Modal, Pagination } from "@/components/ui";
import {
  approveFarmManage,
  listFarmsManage,
  rejectFarmManage,
  type ApprovalStatus,
  type FarmOwnerDto,
} from "@/services/farmService";
import { listPlansManage, type SubscriptionPlanDto } from "@/services/subscriptionPlanService";
import { cn } from "@/utils/cn";
import { computePlanDueDate, formatPlanPriceLabel } from "@/utils/format";

const PAGE_SIZE = 15;
const TABS: { key: ApprovalStatus | ""; label: string }[] = [
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
  { key: "", label: "All" },
];

function statusBadge(status?: ApprovalStatus) {
  if (status === "approved") return "bg-emerald-100 text-emerald-800 ring-emerald-200";
  if (status === "rejected") return "bg-red-100 text-red-800 ring-red-200";
  return "bg-amber-100 text-amber-800 ring-amber-200";
}

function planMonths(plan: SubscriptionPlanDto | undefined): number {
  return plan?.months != null && plan.months >= 1 ? plan.months : 12;
}

function dueDateForPlan(plan: SubscriptionPlanDto | undefined): string {
  return computePlanDueDate(planMonths(plan));
}

function planName(farm: FarmOwnerDto): string {
  const p = farm.farmProfile?.subscriptionPlanId;
  if (p && typeof p === "object" && "name" in p) return p.name;
  return "—";
}

export function FarmApprovals() {
  const [tab, setTab] = useState<ApprovalStatus | "">("pending");
  const [loading, setLoading] = useState(true);
  const [farms, setFarms] = useState<FarmOwnerDto[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [plans, setPlans] = useState<SubscriptionPlanDto[]>([]);

  const [approveTarget, setApproveTarget] = useState<FarmOwnerDto | null>(null);
  const [approvePlanId, setApprovePlanId] = useState("");
  const [approveAmount, setApproveAmount] = useState("");
  const [approveDueDate, setApproveDueDate] = useState("");
  const [approving, setApproving] = useState(false);

  const [rejectTarget, setRejectTarget] = useState<FarmOwnerDto | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejecting, setRejecting] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const res = await listPlansManage({ limit: 100, isActive: "true" });
        setPlans(res.plans);
      } catch {
        setPlans([]);
      }
    })();
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listFarmsManage({
        page,
        limit: PAGE_SIZE,
        search: search || undefined,
        approvalStatus: tab || undefined,
      });
      setFarms(res.farms);
      setTotalPages(res.pagination.totalPages);
    } catch {
      toast.error("Failed to load farms.");
      setFarms([]);
    } finally {
      setLoading(false);
    }
  }, [page, search, tab]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [search, tab]);

  useEffect(() => {
    const t = window.setTimeout(() => setSearch(searchInput.trim()), 350);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  const openApprove = (farm: FarmOwnerDto) => {
    setApproveTarget(farm);
    const preferred =
      farm.farmProfile?.preferredPlanId &&
      typeof farm.farmProfile.preferredPlanId === "object"
        ? farm.farmProfile.preferredPlanId._id
        : typeof farm.farmProfile?.preferredPlanId === "string"
          ? farm.farmProfile.preferredPlanId
          : "";
    const planId = preferred || plans[0]?._id || "";
    setApprovePlanId(planId);
    const plan = plans.find((p) => p._id === planId);
    setApproveAmount(plan ? String(plan.yearlyPriceInr) : "");
    setApproveDueDate(dueDateForPlan(plan));
  };

  const onPlanChange = (planId: string) => {
    setApprovePlanId(planId);
    const plan = plans.find((p) => p._id === planId);
    if (plan) {
      setApproveAmount(String(plan.yearlyPriceInr));
      setApproveDueDate(dueDateForPlan(plan));
    }
  };

  const handleApprove = async () => {
    if (!approveTarget || !approvePlanId) {
      toast.warning("Select a subscription plan.");
      return;
    }
    setApproving(true);
    try {
      await approveFarmManage(approveTarget._id, {
        subscriptionPlanId: approvePlanId,
        dueDate: approveDueDate || undefined,
        amountInr: approveAmount ? Number(approveAmount) : undefined,
      });
      toast.success("Farm approved.");
      setApproveTarget(null);
      void load();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || "Approve failed.");
    } finally {
      setApproving(false);
    }
  };

  const handleReject = async () => {
    if (!rejectTarget || !rejectReason.trim()) {
      toast.warning("Rejection reason is required.");
      return;
    }
    setRejecting(true);
    try {
      await rejectFarmManage(rejectTarget._id, rejectReason.trim());
      toast.success("Farm rejected.");
      setRejectTarget(null);
      setRejectReason("");
      void load();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || "Reject failed.");
    } finally {
      setRejecting(false);
    }
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-xl font-bold text-brand-900 sm:text-2xl">Farm approvals</h1>
        <p className="mt-1 text-sm text-stone-600">Review and approve farm owner registrations.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.label}
            type="button"
            onClick={() => setTab(t.key)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium ring-1 transition",
              tab === t.key
                ? "bg-brand-700 text-white ring-brand-700"
                : "bg-white text-stone-700 ring-stone-200 hover:bg-stone-50",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
        <Input
          className="pl-9"
          placeholder="Search farm, email, owner…"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500">
            <tr>
              <th className="px-4 py-3">Farm</th>
              <th className="px-4 py-3">Owner</th>
              <th className="px-4 py-3 hidden md:table-cell">Location</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 hidden lg:table-cell">Plan</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-stone-500">
                  Loading…
                </td>
              </tr>
            ) : farms.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-stone-500">
                  No farms found.
                </td>
              </tr>
            ) : (
              farms.map((farm) => (
                <tr key={farm._id} className="border-b border-stone-100 last:border-0">
                  <td className="px-4 py-3 font-medium text-brand-900">
                    {farm.farmProfile?.farmName || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div>{farm.name}</div>
                    <div className="text-xs text-stone-500">{farm.email}</div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-stone-600">
                    {farm.farmProfile?.address
                      ? `${farm.farmProfile.address.city}, ${farm.farmProfile.address.state}`
                      : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
                        statusBadge(farm.farmProfile?.approvalStatus),
                      )}
                    >
                      {farm.farmProfile?.approvalStatus || "pending"}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">{planName(farm)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {farm.farmProfile?.approvalStatus === "pending" && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-emerald-700"
                            onClick={() => openApprove(farm)}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-700"
                            onClick={() => setRejectTarget(farm)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      <Modal isOpen={!!approveTarget} onClose={() => setApproveTarget(null)} title="Approve farm">
        {approveTarget && (
          <div className="space-y-4">
            <p className="text-sm text-stone-600">
              Approve <strong>{approveTarget.farmProfile?.farmName}</strong> ({approveTarget.email})
            </p>
            <div>
              <label className="mb-1 block text-xs font-medium text-stone-600">Subscription plan *</label>
              <select
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                value={approvePlanId}
                onChange={(e) => onPlanChange(e.target.value)}
              >
                <option value="">Select plan</option>
                {plans.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name} — {formatPlanPriceLabel(p.yearlyPriceInr, p.months)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-stone-600">Yearly fee (INR)</label>
              <Input value={approveAmount} onChange={(e) => setApproveAmount(e.target.value)} type="number" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-stone-600">Due date</label>
              <Input type="date" value={approveDueDate} onChange={(e) => setApproveDueDate(e.target.value)} />
              <p className="mt-1 text-xs text-stone-500">Auto-calculated from plan duration. You can override if needed.</p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setApproveTarget(null)}>
                Cancel
              </Button>
              <Button onClick={handleApprove} disabled={approving}>
                {approving ? "Approving…" : "Approve"}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={!!rejectTarget} onClose={() => setRejectTarget(null)} title="Reject farm">
        {rejectTarget && (
          <div className="space-y-4">
            <p className="text-sm text-stone-600">
              Reject <strong>{rejectTarget.farmProfile?.farmName}</strong>. The owner will receive an email with your reason.
            </p>
            <div>
              <label className="mb-1 block text-xs font-medium text-stone-600">Reason *</label>
              <textarea
                className="min-h-[100px] w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Explain why the application was rejected…"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRejectTarget(null)}>
                Cancel
              </Button>
              <Button
                className="bg-red-600 hover:bg-red-700 text-white"
                onClick={handleReject}
                disabled={rejecting}
              >
                {rejecting ? "Rejecting…" : "Reject"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
