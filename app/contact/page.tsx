import { getSettings } from "@/lib/settings";
import GlassCard from "@/components/premium/GlassCard";
import { SectionHeading } from "@/components/premium/Section";
import Link from "next/link";
import { Mail, GraduationCap, Users, Github, Linkedin } from "lucide-react";

export const dynamic = "force-dynamic";

/** Contact page — every value comes from admin-editable Site Settings (no hard-coded info). */
export default function ContactPage() {
  const s = getSettings();
  const rows: [string, string, React.ReactNode][] = [
    ["Community email", s.contactEmail || "—", <Mail key="m" size={16} className="text-cyanx" />],
    ["College / Department", s.department || "—", <GraduationCap key="g" size={16} className="text-cyanx" />],
    ["Faculty advisor", s.facultyAdvisor || "—", <Users key="f" size={16} className="text-cyanx" />],
    ["Student lead", s.studentLead || "—", <Users key="s" size={16} className="text-cyanx" />],
  ];
  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Get in touch"
        title={`Contact ${s.communityName}`}
        sub={s.description}
        status={{ label: "Admin-configured", tone: "blue" }}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard className="p-6" glow>
          <h2 className="font-display text-lg font-bold">Reach the committee</h2>
          <div className="mt-3 grid gap-3">
            {rows.map(([label, value, icon]) => (
              <div key={label} className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <span className="mt-0.5">{icon}</span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-muted">{label}</p>
                  <p className="break-words text-sm">{value}</p>
                </div>
              </div>
            ))}
            {s.contactEmail && (
              <a href={`mailto:${s.contactEmail}`} className="btn-primary mt-1 w-fit">Email the community</a>
            )}
          </div>
        </GlassCard>
        <GlassCard className="p-6">
          <h2 className="font-display text-lg font-bold">Follow + explore</h2>
          <div className="mt-3 grid gap-2 text-sm">
            {s.github && (
              <a href={s.github} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-xl border border-white/10 p-3 hover:border-electric/40"><Github size={16} className="text-cyanx" /> GitHub — {s.github.replace(/^https?:\/\//, "")}</a>
            )}
            {s.linkedin ? (
              <a href={s.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-xl border border-white/10 p-3 hover:border-electric/40"><Linkedin size={16} className="text-cyanx" /> LinkedIn page</a>
            ) : (
              <p className="rounded-xl border border-dashed border-white/15 p-3 text-muted">LinkedIn link not published yet — admins add it in Site Settings.</p>
            )}
            <Link href="/members" className="flex items-center gap-2 rounded-xl border border-white/10 p-3 hover:border-electric/40"><Users size={16} className="text-cyanx" /> Member directory</Link>
            <Link href="/search" className="flex items-center gap-2 rounded-xl border border-white/10 p-3 hover:border-electric/40">🔍 Global search</Link>
          </div>
          <p className="mt-4 text-xs text-muted">Vision: {s.vision}</p>
        </GlassCard>
      </div>
    </div>
  );
}
