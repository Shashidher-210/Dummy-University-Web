import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronRight, Inbox } from "lucide-react";

export function PageHeader({ title, description, crumbs = [], action }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
      <div>
        <nav className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2" aria-label="Breadcrumb">
          <span>Home</span>
          {crumbs.map((c, i) => (<span key={i} className="flex items-center gap-1.5"><ChevronRight className="h-3 w-3" />{c}</span>))}
        </nav>
        <h1 className="text-3xl sm:text-4xl font-bold text-primary tracking-tight" data-testid="page-title">{title}</h1>
        {description && <p className="text-muted-foreground mt-1.5 max-w-2xl text-sm">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ title, action, children, className = "", testid }) {
  return (
    <section data-testid={testid} className={`bg-card rounded-xl border border-border ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          {title && <h2 className="font-semibold text-primary text-base">{title}</h2>}
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

const STATUS_COLORS = {
  green: "bg-emerald-50 text-emerald-700 border-emerald-200",
  amber: "bg-amber-50 text-amber-800 border-amber-200",
  red: "bg-red-50 text-red-700 border-red-200",
  blue: "bg-blue-50 text-blue-700 border-blue-200",
  gray: "bg-slate-100 text-slate-600 border-slate-200",
};
export function Tag({ children, color = "gray" }) {
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[color]}`}>{children}</span>;
}

export function statusColor(s = "") {
  s = s.toLowerCase();
  if (/(completed|paid|resolved|active|registered|good|present|graded|approved)/.test(s)) return "green";
  if (/(progress|submitted|upcoming|pending|review|waiting|planned|waitlisted|late)/.test(s)) return "amber";
  if (/(cancelled|closed|overdue|absent|missing|past)/.test(s)) return "red";
  return "blue";
}

export function EmptyState({ text = "Nothing here yet." }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
      <Inbox className="h-8 w-8 mb-3 opacity-50" />
      <p className="text-sm">{text}</p>
    </div>
  );
}

export function Loading({ rows = 3 }) {
  return <div className="space-y-3">{Array.from({ length: rows }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}</div>;
}

export function useApi(path, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const reload = () => setReloadKey((k) => k + 1);
  useEffect(() => {
    let live = true;
    setLoading(true);
    api.get(path).then((r) => live && setData(r.data)).catch(() => {}).finally(() => live && setLoading(false));
    return () => { live = false; };
    // eslint-disable-next-line
  }, [path, reloadKey, ...deps]);
  return { data, loading, reload };
}

export function fmtDate(d) {
  if (!d) return "";
  try { return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); } catch { return d; }
}
export function fmtMoney(n) { return `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`; }
