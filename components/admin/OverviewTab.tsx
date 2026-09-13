import { Users, CalendarDays, Bell, CheckCircle2, Rocket, Award } from "lucide-react";
export function OverviewTab({ totals, byMonth, byCat }: { totals: any; byMonth: any[]; byCat: any[] }) {
  const tiles = [
    { icon: Users, k: "Students", v: totals.users }, { icon: CalendarDays, k: "Events", v: totals.events },
    { icon: Bell, k: "Registrations", v: totals.registrations }, { icon: CheckCircle2, k: "Attendance", v: totals.attendance },
    { icon: Rocket, k: "Projects", v: totals.projects }, { icon: Award, k: "Certificates", v: totals.certificates },
  ];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {tiles.map((t) => <div key={t.k} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"><t.icon size={18} className="text-cyan-300" /><p className="mt-2 font-display text-3xl font-bold">{t.v}</p><p className="text-xs uppercase tracking-wider text-muted">{t.k}</p></div>)}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"><h2 className="font-bold">Registrations by month (live DB)</h2><div className="mt-2 grid gap-1 text-sm">{byMonth.map((m: any) => <div key={m.month} className="flex justify-between rounded-lg bg-white/[0.03] px-3 py-1.5"><span>{m.month}</span><b>{m.count}</b></div>)}{byMonth.length === 0 && <p className="text-sm text-muted">No registrations yet.</p>}</div></div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"><h2 className="font-bold">Category popularity (live DB)</h2><div className="mt-2 grid gap-1 text-sm">{byCat.map((c: any) => <div key={c.cat} className="flex justify-between rounded-lg bg-white/[0.03] px-3 py-1.5"><span>{c.cat}</span><b>{c.count}</b></div>)}{byCat.length === 0 && <p className="text-sm text-muted">No data yet.</p>}</div></div>
      </div>
    </div>
  );
}
