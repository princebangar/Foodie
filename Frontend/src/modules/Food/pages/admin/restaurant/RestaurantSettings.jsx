import { useEffect, useState } from "react";
import { Save, Loader2, Settings, Clock, Truck, ShoppingBag, UtensilsCrossed } from "lucide-react";
import { Button } from "@food/components/ui/button";
import { Input } from "@food/components/ui/input";
import { Label } from "@food/components/ui/label";
import { adminAPI } from "@food/api";
import { toast } from "sonner";

const MIN_MINUTES = 1;
const MAX_MINUTES = 60;

const clampMinutesString = (value) => {
  if (value == null || !Number.isFinite(Number(value))) return "";
  return String(Math.min(MAX_MINUTES, Math.max(MIN_MINUTES, Number(value))));
};

const sanitizeMinutesInput = (value) => {
  const digits = String(value ?? "").replace(/[^\d]/g, "");
  if (digits === "") return "";

  const withoutLeadingZeros = digits.replace(/^0+/, "");
  if (withoutLeadingZeros === "") return "";

  const num = Number(withoutLeadingZeros);
  if (!Number.isFinite(num)) return "";

  if (num > MAX_MINUTES) {
    let candidate = withoutLeadingZeros;
    while (candidate.length > 0) {
      candidate = candidate.slice(0, -1);
      if (!candidate) return "";
      const candidateNum = Number(candidate);
      if (candidateNum >= MIN_MINUTES && candidateNum <= MAX_MINUTES) {
        return candidate;
      }
    }
    return "";
  }

  if (num < MIN_MINUTES) return "";

  return withoutLeadingZeros;
};

const WINDOWS = [
  { key: "deliveryAcceptOrderTimeMinutes", title: "Delivery Accept Order Time", note: "Delivery orders only.", icon: Truck, tint: "bg-blue-50 text-blue-600", placeholder: "e.g. 4" },
  { key: "takeawayAcceptOrderTimeMinutes", title: "Takeaway Accept Order Time", note: "Takeaway orders only.", icon: ShoppingBag, tint: "bg-amber-50 text-amber-600", placeholder: "e.g. 6" },
  { key: "diningAcceptOrderTimeMinutes", title: "Dine-in Table Reservation Accept Time", note: "Dine-in table bookings only.", icon: UtensilsCrossed, tint: "bg-emerald-50 text-emerald-600", placeholder: "e.g. 10" },
];

export default function RestaurantSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState({});
  const [saved, setSaved] = useState({});
  const [values, setValues] = useState({});

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await adminAPI.getRestaurantSettings();
      const data = res?.data?.data || {};
      const next = {};
      WINDOWS.forEach((w) => { next[w.key] = clampMinutesString(data[w.key]); });
      setSaved(next);
      setValues(next);
    } catch (_error) {
      toast.error("Failed to load restaurant settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const isValidMinutesValue = (value) => {
    if (value === "" || value == null) return false;
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed >= MIN_MINUTES && parsed <= MAX_MINUTES;
  };

  const handleSave = async (w) => {
    const value = values[w.key];
    if (!isValidMinutesValue(value)) {
      toast.error(`${w.title} must be between ${MIN_MINUTES} and ${MAX_MINUTES} minutes (0 is not allowed)`);
      return;
    }
    try {
      setSaving((s) => ({ ...s, [w.key]: true }));
      const res = await adminAPI.updateRestaurantSettings({ [w.key]: Number(value) });
      if (res?.data?.success) {
        const v = clampMinutesString(res?.data?.data?.[w.key] ?? value);
        setSaved((s) => ({ ...s, [w.key]: v }));
        setValues((s) => ({ ...s, [w.key]: v }));
        toast.success(`${w.title} saved`);
      } else {
        toast.error(res?.data?.message || "Failed to save settings");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to save settings");
    } finally {
      setSaving((s) => ({ ...s, [w.key]: false }));
    }
  };

  return (
    <div className="p-4 lg:p-6 bg-slate-50 min-h-screen">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-rose-500 to-rose-700 flex items-center justify-center">
            <Settings className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Restaurant Settings</h1>
        </div>
        <p className="text-sm text-slate-600">
          Configure platform-wide restaurant behaviour. More options will be added here over time.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6">
          <div className="flex items-start gap-3 mb-6">
            <div className="w-9 h-9 rounded-lg bg-rose-50 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 text-rose-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Accept Order Time</h2>
              <p className="text-sm text-slate-500 mt-1">
                Set separate accept windows for delivery, takeaway and dine-in table reservations before auto-rejection.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {WINDOWS.map((w) => {
              const Icon = w.icon;
              const busy = !!saving[w.key];
              const canSave = values[w.key] !== saved[w.key] && isValidMinutesValue(values[w.key]);
              return (
                <div key={w.key} className="rounded-xl border border-slate-200 p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${w.tint}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="text-base font-semibold text-slate-900">{w.title}</h3>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={w.key}>Time limit (minutes)</Label>
                    <Input
                      id={w.key}
                      type="text"
                      inputMode="numeric"
                      pattern="[1-9][0-9]*"
                      value={values[w.key] ?? ""}
                      onChange={(e) => setValues((s) => ({ ...s, [w.key]: sanitizeMinutesInput(e.target.value) }))}
                      disabled={loading || busy}
                      placeholder={saved[w.key] ? undefined : w.placeholder}
                    />
                    <p className="text-xs text-slate-500">
                      {saved[w.key]
                        ? `Currently set: ${saved[w.key]} min.`
                        : "No time set yet. Enter a value between 1–60 minutes."}{" "}
                      Allowed range: {MIN_MINUTES}–{MAX_MINUTES} (0 not allowed). {w.note}
                    </p>
                  </div>
                  <Button
                    onClick={() => handleSave(w)}
                    disabled={!canSave || busy || loading}
                    className="bg-rose-600 hover:bg-rose-700 text-white flex items-center gap-2"
                  >
                    {busy ? (<><Loader2 className="w-4 h-4 animate-spin" />Saving...</>) : (<><Save className="w-4 h-4" />Save Settings</>)}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
