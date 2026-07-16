import { api } from "@/lib/api";
import { useApi, PageHeader, Card, Loading, Tag, fmtMoney, fmtDate } from "@/components/common";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function Campus() {
  const { data, loading, reload } = useApi("/campus");
  if (loading) return <Loading rows={5} />;
  const reg = data.registered_events || [];
  const register = async (id) => { await api.post("/campus/event/register", { event_id: id }); toast.success("Registered for event"); reload(); };

  return (
    <div>
      <PageHeader title="Campus Life" description="Housing, dining, events, clubs and campus news." crumbs={["Campus Life"]} />
      <Tabs defaultValue="events">
        <TabsList data-testid="campus-tabs" className="flex-wrap h-auto"><TabsTrigger value="events">Events</TabsTrigger><TabsTrigger value="clubs">Clubs</TabsTrigger><TabsTrigger value="news">News</TabsTrigger>{data.housing && <TabsTrigger value="housing">Housing & Dining</TabsTrigger>}</TabsList>

        <TabsContent value="events" className="mt-5"><div className="grid sm:grid-cols-2 gap-4">{data.events.map((e) => (
          <Card key={e.id} testid={`event-${e.id}`}><div className="flex justify-between"><div><p className="font-semibold text-primary text-sm">{e.title}</p><p className="text-xs text-muted-foreground">{e.location} · {fmtDate(e.date)}</p><Tag color="blue">{e.category}</Tag></div></div>
            <Button size="sm" variant={reg.includes(e.id) ? "outline" : "default"} className={reg.includes(e.id) ? "mt-3" : "mt-3 ald-navy text-white"} disabled={reg.includes(e.id)} onClick={() => register(e.id)} data-testid={`register-event-${e.id}`}>{reg.includes(e.id) ? "Registered ✓" : "Register"}</Button></Card>
        ))}</div></TabsContent>

        <TabsContent value="clubs" className="mt-5"><div className="grid sm:grid-cols-2 gap-4">{data.clubs.map((c, i) => (
          <Card key={i} testid={`club-${i}`}><p className="font-semibold text-primary text-sm">{c.name}</p><p className="text-sm text-slate-600 mt-1">{c.desc}</p><p className="text-xs text-muted-foreground mt-2">{c.members} members</p><Button size="sm" variant="outline" className="mt-3" onClick={() => toast.success("Joined club (demo)")}>Join</Button></Card>
        ))}</div></TabsContent>

        <TabsContent value="news" className="mt-5"><div className="space-y-3">{data.news.map((n, i) => (
          <Card key={i} testid={`news-${i}`}><div className="flex justify-between"><p className="font-semibold text-primary text-sm">{n.title}</p><span className="text-xs text-muted-foreground">{fmtDate(n.date)}</span></div><p className="text-sm text-slate-600 mt-1">{n.summary}</p></Card>
        ))}</div></TabsContent>

        {data.housing && <TabsContent value="housing" className="mt-5 grid sm:grid-cols-2 gap-6">
          <Card title="Housing" testid="housing"><Row l="Assignment" v={data.housing.assignment} /><Row l="Occupancy" v={data.housing.roommate} /><Row l="Contract" v={data.housing.contract} /><Row l="Charges" v={data.housing.charges} />
            <div className="mt-3 pt-3 border-t"><p className="text-xs font-semibold text-primary mb-1">Maintenance</p>{data.maintenance.map((m) => <div key={m.id} className="flex justify-between text-sm"><span>{m.issue}</span><Tag color="amber">{m.status}</Tag></div>)}</div>
          </Card>
          <Card title="Dining" testid="dining"><Row l="Plan" v={data.dining.plan} /><Row l="Balance" v={fmtMoney(data.dining.balance)} />
            <div className="mt-3 pt-3 border-t"><p className="text-xs font-semibold text-primary mb-1">Recent Transactions</p>{data.dining.transactions.map((t, i) => <div key={i} className="flex justify-between text-sm py-0.5"><span className="text-slate-600">{t.location}</span><span>{fmtMoney(t.amount)}</span></div>)}</div>
          </Card>
        </TabsContent>}
      </Tabs>
    </div>
  );
}
const Row = ({ l, v }) => <div className="flex justify-between py-1.5 border-b last:border-0 text-sm"><span className="text-muted-foreground">{l}</span><span className="font-medium text-right">{v}</span></div>;
