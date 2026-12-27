import { useState, useMemo } from "react";
import { useParams, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { toast } from "sonner";
import { getNextViewingDates } from "@shared/viewingCalendar";
import {
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  MessageSquare,
  ArrowLeft,
  CheckCircle2,
  BedDouble,
  Bath,
  Ruler,
  MapPin,
} from "lucide-react";

const TIME_SLOTS = [
  "09:00", "10:00", "11:00",
  "13:00", "14:00", "15:00", "16:00", "17:00",
];

export default function BookingPage() {
  const params = useParams<{ propertyId: string }>();
  const propertyId = parseInt(params.propertyId ?? "0", 10);
  const [, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [form, setForm] = useState({
    tenantName: user?.name ?? "",
    tenantEmail: user?.email ?? "",
    tenantPhone: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const { data: property, isLoading: propLoading } = trpc.properties.byId.useQuery(
    { id: propertyId },
    { enabled: propertyId > 0 }
  );

  const dateInput = useMemo(() => ({ propertyId, date: selectedDate }), [propertyId, selectedDate]);
  const availability = trpc.bookings.bookedSlots.useQuery(
    dateInput,
    { enabled: !!selectedDate && propertyId > 0 }
  );

  const bookedSlots = availability.data ?? [];
  const availabilityReady = availability.isSuccess && !availability.isFetching && !availability.isError;
  const createBooking = trpc.bookings.create.useMutation({
    onSuccess: () => setSubmitted(true),
    onError: (err) => toast.error(err.message),
  });

  const days = getNextViewingDates();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) { startLogin(); return; }
    if (!selectedDate || !selectedSlot) {
      toast.error("請選擇看房日期和時間");
      return;
    }
    if (!days.includes(selectedDate) || !availabilityReady || bookedSlots.includes(selectedSlot)) {
      toast.error("目前無法確認該時段，請重新選擇");
      return;
    }
    createBooking.mutate({
      propertyId,
      ...form,
      visitDate: selectedDate,
      timeSlot: selectedSlot,
    });
  };

  if (propLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#1a1a2e]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#e2b714] border-t-transparent" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#1a1a2e] text-white">
        <p className="text-xl">找不到該房源。</p>
        <button onClick={() => navigate("/")} className="text-[#e2b714] underline">返回首頁</button>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#1a1a2e] px-6 text-center text-white">
        <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200 }}>
          <CheckCircle2 className="mx-auto h-20 w-20 text-[#e2b714]" />
        </motion.div>
        <h1 className="text-3xl font-bold">預約申請已送出！</h1>
        <p className="max-w-md text-white/70">
          您已成功提交 <strong className="text-white">{property.title}</strong> 的看房申請，
          預約時間為 <strong className="text-white">{selectedDate}</strong>{" "}
          <strong className="text-white">{selectedSlot}</strong>。
          房東將盡快審核並確認。
        </p>
        <div className="flex gap-4">
          <button onClick={() => navigate("/")} className="rounded-xl border border-white/20 px-6 py-3 text-white hover:border-[#e2b714] hover:text-[#e2b714]">
            返回首頁
          </button>
          <button onClick={() => navigate("/dashboard")} className="rounded-xl bg-[#e2b714] px-6 py-3 font-semibold text-[#1a1a2e]">
            我的預約
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a1a2e] px-4 py-10 text-white">
      <div className="mx-auto max-w-5xl">
        <button onClick={() => navigate("/")} className="mb-8 flex items-center gap-2 text-white/60 hover:text-[#e2b714]">
          <ArrowLeft className="h-4 w-4" /> 返回房源列表
        </button>

        <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
          {/* 房源摘要 */}
          <div>
            <div className="overflow-hidden rounded-2xl">
              <img src={property.image ?? ""} alt={property.title} className="h-64 w-full object-cover" />
            </div>
            <div className="mt-6">
              <h1 className="text-3xl font-bold">{property.title}</h1>
              <p className="mt-2 flex items-center gap-2 text-white/60"><MapPin className="h-4 w-4" />{property.location}</p>
              <p className="mt-3 text-2xl font-semibold text-[#e2b714]">
                NT$ {property.price.toLocaleString('zh-TW')}
                <span className="text-sm font-normal text-white/50">/月</span>
              </p>
              <div className="mt-4 flex gap-6 text-sm text-white/70">
                <span className="flex items-center gap-1"><BedDouble className="h-4 w-4 text-[#e2b714]" />{property.bedrooms} 房</span>
                <span className="flex items-center gap-1"><Bath className="h-4 w-4 text-[#e2b714]" />{property.bathrooms} 衛</span>
                <span className="flex items-center gap-1"><Ruler className="h-4 w-4 text-[#e2b714]" />{property.area} 坪</span>
              </div>
              {property.description && (
                <p className="mt-4 text-white/60 leading-relaxed">{property.description}</p>
              )}
            </div>
          </div>

          {/* 預約表單 */}
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleSubmit}
            className="rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-xl"
          >
            <h2 className="mb-6 text-xl font-semibold">預約看房</h2>

            {/* 日期選擇 */}
            <div className="mb-5">
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-white/80">
                <Calendar className="h-4 w-4 text-[#e2b714]" /> 選擇日期
              </label>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                {days.map((d) => {
                  const dt = new Date(d + "T00:00:00.000Z");
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => { setSelectedDate(d); setSelectedSlot(""); }}
                      className={`flex flex-col items-center rounded-xl border py-2 text-xs transition-colors ${
                        selectedDate === d
                          ? "border-[#e2b714] bg-[#e2b714] text-[#1a1a2e] font-bold"
                          : "border-white/15 text-white/70 hover:border-[#e2b714]/60"
                      }`}
                    >
                      <span>{dt.toLocaleDateString("zh-TW", { weekday: "short", timeZone: "UTC" })}</span>
                      <span className="font-semibold">{dt.getUTCDate()}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 時間段選擇 */}
            <AnimatePresence>
              {selectedDate && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-5 overflow-hidden"
                >
                  <label className="mb-2 flex items-center gap-2 text-sm font-medium text-white/80">
                    <Clock className="h-4 w-4 text-[#e2b714]" /> 選擇時間
                  </label>
                  <p className="mb-2 text-xs text-white/70" role="status">
                    {availability.isError ? "無法取得時段，請重試。" : !availabilityReady ? "正在確認時段…" : "僅顯示已核准的占用時段；可選不代表已保留，仍須房東確認。"}
                  </p>
                  {availability.isError && <button type="button" className="mb-2 text-sm underline" onClick={() => { void availability.refetch(); }}>重試</button>}
                  <div className="grid grid-cols-4 gap-2">
                    {TIME_SLOTS.map((slot) => {
                      const taken = bookedSlots.includes(slot);
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={taken || !availabilityReady}
                          onClick={() => setSelectedSlot(slot)}
                          className={`rounded-lg border py-2 text-sm transition-colors ${
                            taken
                              ? "cursor-not-allowed border-white/5 text-white/20 line-through"
                              : selectedSlot === slot
                              ? "border-[#e2b714] bg-[#e2b714] font-semibold text-[#1a1a2e]"
                              : "border-white/15 text-white/70 hover:border-[#e2b714]/60"
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 聯絡資訊 */}
            <div className="mb-4 space-y-3">
              <div className="relative">
                <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <input
                  required
                  placeholder="您的姓名"
                  value={form.tenantName}
                  onChange={(e) => setForm({ ...form, tenantName: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-white/5 py-3 pl-10 pr-4 text-sm text-white placeholder-white/30 outline-none focus:border-[#e2b714]"
                />
              </div>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <input
                  required
                  type="email"
                  placeholder="電子郵件"
                  value={form.tenantEmail}
                  onChange={(e) => setForm({ ...form, tenantEmail: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-white/5 py-3 pl-10 pr-4 text-sm text-white placeholder-white/30 outline-none focus:border-[#e2b714]"
                />
              </div>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <input
                  placeholder="聯絡電話（選填）"
                  value={form.tenantPhone}
                  onChange={(e) => setForm({ ...form, tenantPhone: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-white/5 py-3 pl-10 pr-4 text-sm text-white placeholder-white/30 outline-none focus:border-[#e2b714]"
                />
              </div>
              <div className="relative">
                <MessageSquare className="absolute left-3 top-3.5 h-4 w-4 text-white/40" />
                <textarea
                  rows={3}
                  placeholder="給房東的留言（選填）"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-white/5 py-3 pl-10 pr-4 text-sm text-white placeholder-white/30 outline-none focus:border-[#e2b714]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={createBooking.isPending || (!!selectedDate && (!availabilityReady || bookedSlots.includes(selectedSlot)))}
              className="w-full rounded-xl bg-[#e2b714] py-3.5 font-semibold text-[#1a1a2e] transition-transform hover:scale-[1.02] disabled:opacity-60"
            >
              {createBooking.isPending ? "提交中…" : isAuthenticated ? "送出預約申請" : "登入後預約"}
            </button>
          </motion.form>
        </div>
      </div>
    </div>
  );
}
