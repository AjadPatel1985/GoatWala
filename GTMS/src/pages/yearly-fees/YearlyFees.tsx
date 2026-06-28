import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { toast } from "react-toastify";
import { Button, Input, Modal, Pagination } from "@/components/ui";
import { listYearlyFeesManage, updateYearlyFeeManage } from "@/services/yearlyFeeService";
import type { FarmOwnerDto, YearlyFeeStatus } from "@/services/farmService";
import { listPlansManage, type SubscriptionPlanDto } from "@/services/subscriptionPlanService";
import { computePlanDueDate, formatPlanPriceLabel } from "@/utils/format";
import { cn } from "@/utils/cn";

const PAGE_SIZE = 15;
const DUE_WITHIN_DAYS = 7;

function feeStatusBadge(status?: YearlyFeeStatus) {
  if (status === "paid") return "bg-emerald-100 text-emerald-800";
  if (status === "overdue") return "bg-red-100 text-red-800";
  return "bg-amber-100 text-amber-800";
}

function fmtDate(v?: string) {
  if (!v) return "—";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString("en-IN");
}

function fmtInr(n?: number) {
  if (n == null) return "—";
  return `₹${n.toLocaleString("en-IN")}`;
}

function planNameForFarm(farm: FarmOwnerDto): string {
  const p = farm.farmProfile?.subscriptionPlanId;
  if (p && typeof p === "object" && "name" in p) return p.name;
  return "—";
}

function planIdForFarm(farm: FarmOwnerDto): string {
  const p = farm.farmProfile?.subscriptionPlanId;
  if (p && typeof p === "object" && "_id" in p) return p._id;
  if (typeof p === "string") return p;
  return "";
}

export function YearlyFees() {
  const [loading, setLoading] = useState(true);
  const [farms, setFarms] = useState<FarmOwnerDto[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlanDto[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState<YearlyFeeStatus | "">("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [editTarget, setEditTarget] = useState<FarmOwnerDto | null>(null);
  const [editPlanId, setEditPlanId] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editDueDate, setEditDueDate] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [saving, setSaving] = useState(false);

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
      const res = await listYearlyFeesManage({
        page,
        limit: PAGE_SIZE,
        search: search || undefined,
        status: statusFilter || undefined,
        dueWithinDays: DUE_WITHIN_DAYS,
      });
      setFarms(res.farms);
      setTotalPages(res.pagination.totalPages);
    } catch {
      toast.error("Failed to load yearly fees.");
      setFarms([]);
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  useEffect(() => {
    const t = window.setTimeout(() => setSearch(searchInput.trim()), 350);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  const applyPlanDefaults = (planId: string) => {
    const plan = plans.find((p) => p._id === planId);
    if (!plan) return;
    setEditAmount(String(plan.yearlyPriceInr));
    setEditDueDate(computePlanDueDate(plan.months ?? 12));
  };

  const openEdit = (farm: FarmOwnerDto) => {
    setEditTarget(farm);
    const fee = farm.farmProfile?.yearlyFee;
    const planId = planIdForFarm(farm) || plans[0]?._id || "";
    setEditPlanId(planId);
    setEditAmount(fee?.amountInr != null ? String(fee.amountInr) : "");
    setEditDueDate(fee?.dueDate ? fee.dueDate.slice(0, 10) : "");
    setEditNotes(fee?.notes || "");
  };

  const onPlanChange = (planId: string) => {
    setEditPlanId(planId);
    applyPlanDefaults(planId);
  };

  const handleSave = async (markPaid = false) => {
    if (!editTarget) return;
    if (!editPlanId) {
      toast.warning("Select a subscription plan.");
      return;
    }
    setSaving(true);
    try {
      await updateYearlyFeeManage(editTarget._id, {
        subscriptionPlanId: editPlanId,
        amountInr: editAmount ? Number(editAmount) : undefined,
        dueDate: editDueDate || undefined,
        notes: editNotes,
        markPaid,
        status: markPaid ? "paid" : undefined,
      });
      toast.success(markPaid ? "Marked as paid." : "Fee and plan updated.");
      setEditTarget(null);
      void load();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || "Update failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-xl font-bold text-brand-900 sm:text-2xl">Yearly fees</h1>
        <p className="mt-1 text-sm text-stone-600">
          Farms with subscription fees due within the next {DUE_WITHIN_DAYS} days.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-0 flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <Input
            className="pl-9"
            placeholder="Search farm or email…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>
        <select
          className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as YearlyFeeStatus | "")}
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="overdue">Overdue</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500">
            <tr>
              <th className="px-4 py-3">Farm</th>
              <th className="px-4 py-3">Plan</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Due date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 hidden md:table-cell">Paid on</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-stone-500">
                  Loading…
                </td>
              </tr>
            ) : farms.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-stone-500">
                  No farms with fees due in the next {DUE_WITHIN_DAYS} days.
                </td>
              </tr>
            ) : (
              farms.map((farm) => {
                const fee = farm.farmProfile?.yearlyFee;
                return (
                  <tr key={farm._id} className="border-b border-stone-100 last:border-0">
                    <td className="px-4 py-3">
                      <div className="font-medium">{farm.farmProfile?.farmName || farm.name}</div>
                      <div className="text-xs text-stone-500">{farm.email}</div>
                    </td>
                    <td className="px-4 py-3 text-stone-700">{planNameForFarm(farm)}</td>
                    <td className="px-4 py-3">{fmtInr(fee?.amountInr)}</td>
                    <td className="px-4 py-3">{fmtDate(fee?.dueDate)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium",
                          feeStatusBadge(fee?.status),
                        )}
                      >
                        {fee?.status || "pending"}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">{fmtDate(fee?.paidAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <Button size="sm" variant="outline" onClick={() => openEdit(farm)}>
                        Manage
                      </Button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      <Modal isOpen={!!editTarget} onClose={() => setEditTarget(null)} title="Manage yearly fee">
        {editTarget && (
          <div className="space-y-4">
            <p className="text-sm text-stone-600">
              {editTarget.farmProfile?.farmName} ({editTarget.email})
            </p>
            <div>
              <label className="mb-1 block text-xs font-medium text-stone-600">Subscription plan *</label>
              {plans.length > 0 ? (
                <select
                  className="h-11 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  value={editPlanId}
                  onChange={(e) => onPlanChange(e.target.value)}
                >
                  <option value="">Select plan</option>
                  {plans.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name} — {formatPlanPriceLabel(p.yearlyPriceInr, p.months)}
                      {p.maxGoats != null && p.maxGoats > 0 ? ` · ${p.maxGoats} goats max` : ""}
                    </option>
                  ))}
                </select>
              ) : (
                <p className="text-xs text-amber-800">No active plans — create one first.</p>
              )}
              <p className="mt-1 text-xs text-stone-500">
                Changing the plan updates the fee amount and due date from plan settings. You can adjust them below.
              </p>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-stone-600">Amount (INR)</label>
              <Input type="number" value={editAmount} onChange={(e) => setEditAmount(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-stone-600">Due date</label>
              <Input type="date" value={editDueDate} onChange={(e) => setEditDueDate(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-stone-600">Notes</label>
              <textarea
                className="min-h-[80px] w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="outline" onClick={() => setEditTarget(null)}>
                Cancel
              </Button>
              <Button variant="outline" onClick={() => handleSave(false)} disabled={saving}>
                Save
              </Button>
              <Button onClick={() => handleSave(true)} disabled={saving}>
                {saving ? "Saving…" : "Mark paid"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
