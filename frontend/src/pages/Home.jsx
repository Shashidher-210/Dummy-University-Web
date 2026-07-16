import { Link, useNavigate } from "react-router-dom";
import { useApi, Card, Loading, Tag } from "@/components/common";
import { useAuth } from "@/context/AuthContext";
import { Progress } from "@/components/ui/progress";
import { Mail, BookOpen, Library, ClipboardList, CreditCard, LifeBuoy, ArrowRight, AlertTriangle, CalendarClock } from "lucide-react";

const QUICK = [
  { label: "University Mail", to: "/mail", icon: Mail },
  { label: "LMS", to: "/lms", icon: BookOpen },
  { label: "Library", to: "/library", icon: Library },
  { label: "Registration", to: "/registration", icon: ClipboardList },
  { label: "Student Account", to: "/finance", icon: CreditCard },
  { label: "Service Desk", to: "/support", icon: LifeBuoy },
];

export default function Home() {
  const { user } = useAuth();
  const { data, loading } = useApi("/dashboard");
  const nav = useNavigate();
  const name = data?.student?.preferred_name || user?.name?.split(" ")[0] || "Student";

  return (
    <div className="space-y-8">
      <section className="relative rounded-2xl overflow-hidden ald-navy text-white"
        style={{ backgroundImage: "linear-gradient(hsla(213,66%,13%,0.82), hsla(213,66%,16%,0.9)), url('https://images.unsplash.com/photo-1591123120675-6f7f1aae0e5b?crop=entropy&cs=srgb&fm=jpg&q=85&w=1600')", backgroundSize: "cover", backgroundPosition: "center" }}>
        <div className="px-7 sm:px-10 py-10 sm:py-14">
          <p className="text-accent font-medium text-sm mb-2">Aldenwood University</p>
          <h1 className="font-serif-hero text-4xl sm:text-5xl mb-3">Welcome back, {name}.</h1>
          <p className="text-white/75 max-w-xl">{loading ? "Loading your term…" : data?.empty ? "Explore your student portal." : `Fall 2026 · ${data?.term_progress?.credits || 0} credits in progress · GPA ${data?.term_progress?.gpa || "—"}`}</p>
        </div>
      </section>

      <section aria-label="Quick launch">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {QUICK.map((q) => (
            <Link key={q.label} to={q.to} data-testid={`quick-${q.label.toLowerCase().replace(/ /g, "-")}`}
              className="group bg-card border border-border rounded-xl p-4 flex flex-col items-center gap-2.5 text-center hover:border-accent hover:shadow-sm transition-[border-color,box-shadow]">
              <span className="h-11 w-11 rounded-full ald-navy text-white flex items-center justify-center group-hover:bg-accent group-hover:text-primary transition-colors"><q.icon className="h-5 w-5" /></span>
              <span className="text-xs font-semibold text-primary leading-tight">{q.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {loading ? <Loading rows={4} /> : data?.empty ? (
        <Card><p className="text-muted-foreground text-sm">This account has no enrolled courses or records. Sign in with the demo student to explore the full portal.</p></Card>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card title="Current Courses" action={<Link to="/lms" className="text-xs font-semibold text-primary flex items-center gap-1">View all <ArrowRight className="h-3 w-3" /></Link>} testid="home-courses">
              <div className="space-y-3">
                {data.courses.map((c) => (
                  <Link to={`/lms/${c.id}`} key={c.id} className="flex items-center gap-4 rounded-lg border border-border p-3 hover:border-accent transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2"><span className="font-semibold text-primary text-sm">{c.code}</span>{c.unread > 0 && <Tag color="amber">{c.unread} new</Tag>}</div>
                      <p className="text-sm text-slate-600 truncate">{c.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{c.instructor} · {c.schedule}</p>
                    </div>
                    <div className="w-24 hidden sm:block"><Progress value={c.progress} className="h-1.5" /><p className="text-[11px] text-muted-foreground mt-1 text-right">{c.progress}%</p></div>
                  </Link>
                ))}
              </div>
            </Card>
            <Card title="Important Announcements" testid="home-announcements">
              <ul className="divide-y divide-border -my-1">
                {data.announcements.map((a, i) => (
                  <li key={i} className="py-3 flex justify-between gap-4"><span className="text-sm text-slate-700">{a.title}</span><span className="text-xs text-muted-foreground shrink-0">{a.date}</span></li>
                ))}
              </ul>
            </Card>
          </div>

          <div className="space-y-6">
            {data.urgent && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-4" data-testid="home-urgent">
                <div className="flex items-center gap-2 text-amber-800 font-semibold text-sm mb-1"><AlertTriangle className="h-4 w-4" />Action Required</div>
                <p className="text-sm text-amber-900">{data.urgent.text}</p>
                <button onClick={() => nav(data.urgent.action)} className="mt-2 text-xs font-bold text-amber-900 underline">Go to Student Account</button>
              </div>
            )}
            <Card title="Current Term Progress" testid="home-progress">
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Term</span><span className="font-medium">{data.term_progress.term}</span></div>
                <div><div className="flex justify-between mb-1"><span className="text-muted-foreground">Completion</span><span className="font-medium">{data.term_progress.completed_pct}%</span></div><Progress value={data.term_progress.completed_pct} className="h-2" /></div>
                <div className="flex justify-between pt-1"><span className="text-muted-foreground">Cumulative GPA</span><span className="font-semibold text-primary">{data.term_progress.gpa}</span></div>
              </div>
            </Card>
            <Card title="Upcoming Term" testid="home-upcoming">
              <div className="flex items-start gap-3"><CalendarClock className="h-5 w-5 text-primary mt-0.5" /><div className="text-sm"><p className="font-medium text-primary">{data.upcoming_term.term}</p><p className="text-muted-foreground text-xs mt-0.5">Registration opens {data.upcoming_term.registration_opens}</p></div></div>
            </Card>
            <Card title="Academic Advisor" testid="home-advisor">
              <p className="font-semibold text-primary text-sm">{data.advisor.name}</p>
              <p className="text-xs text-muted-foreground">{data.advisor.title}</p>
              <p className="text-xs text-slate-600 mt-2">{data.advisor.email}</p>
              <p className="text-xs text-muted-foreground">Office hours: {data.advisor.hours}</p>
              <Link to="/appointments" className="mt-3 inline-block text-xs font-semibold text-primary underline">Book appointment</Link>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
