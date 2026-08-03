import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { toast } from "sonner";
import {
  CheckCircle2,
  XCircle,
  Clock,
  CalendarDays,
  Home,
  Phone,
  Mail,
  MessageSquare,
  ArrowLeft,
  User,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useLocation } from "wouter";

type BookingStatus = "pending" | "approved" | "rejected" | "cancelled";

const STATUS_CONFIG: Record<BookingStatus, { label: string; color: string; icon: React.ReactNode }> = {
  pending: { label: "待審核", color: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30", icon: <Clock className="h-4 w-4" /> },
  approved: { label: "已確認", color: "text-green-400 bg-green-400/10 border-green-400/30", icon: <CheckCircle2 className="h-4 w-4" /> },
  rejected: { label: "已拒絕", color: "text-red-400 bg-red-400/10 border-red-400/30", icon: <XCircle className="h-4 w-4" /> },
  cancelled: { label: "已取消", color: "text-white/40 bg-white/5 border-white/10", icon: <XCircle className="h-4 w-4" /> },
};

function StatusBadge({ status }: { status: BookingStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${cfg.color}`}>
      {cfg.icon}{cfg.label}
    </span>
  );
}

function BookingCard({ row, onUpdate }: {
  row: { booking: any; property: any };
  onUpdate: (id: number, status: "approved" | "rejected" | "cancelled", note?: string) => void;
}) {
  const { booking, property } = row;
  const [expanded, setExpanded] = useState(false);
  const [note, setNote] = useState(booking.landlordNote ?? "");

  const visitDate = new Date(booking.visitDate);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-white/10 bg-white/[0.05] backdrop-blur-xl"
    >
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={booking.status as BookingStatus} />
            <span className="text-xs text-white/40">#{booking.id}</span>
          </div>
          <h3 className="mt-2 flex items-center gap-2 font-semibold text-white">
            <Home className="h-4 w-4 text-[#e2b714]" />
            {property?.title ?? "—"}
          </h3>
          <div className="mt-2 flex flex-wrap gap-4 text-sm text-white/60">
            <span className="flex items-center gap-1.5"><User className="h-3.5 w-3.5" />{booking.tenantName}</span>
            <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" />{booking.tenantEmail}</span>
            {booking.tenantPhone && <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" />{booking.tenantPhone}</span>}
          </div>
          <div className="mt-2 flex items-center gap-2 text-sm">
            <CalendarDays className="h-4 w-4 text-[#e2b714]" />
            <span className="text-white">{visitDate.toLocaleDateString("zh-TW", { weekday: "short", month: "long", day: "numeric" })}</span>
            <Clock className="ml-2 h-4 w-4 text-[#e2b714]" />
            <span className="text-white">{booking.timeSlot}</span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {booking.status === "pending" && (
            <>
              <button
                onClick={() => onUpdate(booking.id, "approved", note)}
                className="flex items-center gap-1.5 rounded-lg bg-green-500/20 px-3 py-2 text-sm font-medium text-green-400 hover:bg-green-500/30"
              >
                <CheckCircle2 className="h-4 w-4" /> 確認預約
              </button>
              <button
                onClick={() => onUpdate(booking.id, "rejected", note)}
                className="flex items-center gap-1.5 rounded-lg bg-red-500/20 px-3 py-2 text-sm font-medium text-red-400 hover:bg-red-500/30"
              >
                <XCircle className="h-4 w-4" /> 拒絕預約
              </button>
            </>
          )}
          <button
            onClick={() => setExpanded(!expanded)}
            className="rounded-lg border border-white/15 p-2 text-white/60 hover:text-white"
          >
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-white/10 px-5 pb-5 pt-4"
          >
            {booking.message && (
              <div className="mb-4 flex gap-2 text-sm text-white/70">
                <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#e2b714]" />
                <p>{booking.message}</p>
              </div>
            )}
            <label className="mb-1.5 block text-xs font-medium text-white/50">給租客的備註</label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="新增備註（選填）…"
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-[#e2b714]"
            />
            {booking.status === "approved" && (
              <button
                onClick={() => onUpdate(booking.id, "cancelled", note)}
                className="mt-3 rounded-lg border border-white/15 px-4 py-2 text-sm text-white/60 hover:border-red-400/50 hover:text-red-400"
              >
                取消此預約
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function LandlordDashboard() {
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();
  const [filter, setFilter] = useState<"all" | BookingStatus>("all");
  const utils = trpc.useUtils();

  const { data: rows = [], isLoading } = trpc.bookings.landlordBookings.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const updateStatus = trpc.bookings.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("預約狀態已更新");
      utils.bookings.landlordBookings.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#1a1a2e]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#e2b714] border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#1a1a2e] text-white">
        <h2 className="text-2xl font-bold">請先登入以查看管理面板</h2>
        <button onClick={startLogin} className="rounded-xl bg-[#e2b714] px-8 py-3 font-semibold text-[#1a1a2e]">
          立即登入
        </button>
      </div>
    );
  }

  const filtered = filter === "all" ? rows : rows.filter((r) => r.booking.status === filter);

  const counts = {
    all: rows.length,
    pending: rows.filter((r) => r.booking.status === "pending").length,
    approved: rows.filter((r) => r.booking.status === "approved").length,
    rejected: rows.filter((r) => r.booking.status === "rejected").length,
    cancelled: rows.filter((r) => r.booking.status === "cancelled").length,
  };

  const FILTER_LABELS: Record<string, string> = {
    all: "全部",
    pending: "待審核",
    approved: "已確認",
    rejected: "已拒絕",
  };

  return (
    <div className="min-h-screen bg-[#1a1a2e] px-4 py-10 text-white">
      <div className="mx-auto max-w-4xl">
        <button onClick={() => navigate("/")} className="mb-6 flex items-center gap-2 text-white/60 hover:text-[#e2b714]">
          <ArrowLeft className="h-4 w-4" /> 返回首頁
        </button>

        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold">預約管理面板</h1>
            <p className="mt-1 text-white/60">管理所有房源的看房預約申請</p>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 p-1">
            {(["all", "pending", "approved", "rejected"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`rounded-xl px-3 py-1.5 text-sm font-medium transition-colors ${
                  filter === s ? "bg-[#e2b714] text-[#1a1a2e]" : "text-white/60 hover:text-white"
                }`}
              >
                {FILTER_LABELS[s]} {counts[s] > 0 && <span className="ml-1 opacity-70">({counts[s]})</span>}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#e2b714] border-t-transparent" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-white/10 bg-white/5 py-20 text-center">
            <CalendarDays className="h-12 w-12 text-white/20" />
            <p className="text-white/50">目前沒有預約紀錄</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {filtered.map((row) => (
              <BookingCard
                key={row.booking.id}
                row={row}
                onUpdate={(id, status, note) =>
                  updateStatus.mutate({ bookingId: id, status, landlordNote: note })
                }
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
