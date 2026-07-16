import { api } from "@/lib/api";
import { useApi, PageHeader, Card, Loading, Tag, statusColor, fmtDate, EmptyState } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Bell } from "lucide-react";

export default function Notifications() {
  const { data, loading, reload } = useApi("/notifications");
  if (loading) return <Loading rows={4} />;
  const items = data.notifications || [];

  const markAll = async () => { await api.post("/notifications/read", { ids: items.filter((n) => !n.read).map((n) => n.id) }); reload(); };
  const markOne = async (id) => { await api.post("/notifications/read", { ids: [id] }); reload(); };

  return (
    <div>
      <PageHeader title="Notifications" description="Academic, financial, international and campus notices." crumbs={["Communication", "Notifications"]}
        action={data.unread > 0 && <Button variant="outline" onClick={markAll} data-testid="mark-all-read">Mark all read</Button>} />
      {items.length === 0 ? <Card><EmptyState text="You're all caught up." /></Card> : (
        <Card className="p-0"><div className="divide-y divide-border" data-testid="notif-list">
          {items.map((n) => (
            <button key={n.id} onClick={() => markOne(n.id)} className={`w-full text-left px-4 py-3 flex gap-3 hover:bg-slate-50 ${!n.read ? "bg-primary/[0.03]" : ""}`} data-testid={`notif-${n.id}`}>
              <span className={`h-2 w-2 rounded-full mt-1.5 shrink-0 ${!n.read ? "bg-accent" : "bg-transparent"}`} />
              <div className="flex-1"><div className="flex justify-between gap-2"><Tag color={statusColor(n.category)}>{n.category}</Tag><span className="text-[11px] text-muted-foreground">{fmtDate(n.date)}</span></div><p className={`text-sm mt-1 ${!n.read ? "font-medium" : "text-slate-600"}`}>{n.text}</p></div>
            </button>
          ))}
        </div></Card>
      )}
    </div>
  );
}
