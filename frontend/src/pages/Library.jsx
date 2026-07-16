import { useState } from "react";
import { api } from "@/lib/api";
import { useApi, PageHeader, Card, Loading, Tag, fmtDate } from "@/components/common";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function Library() {
  const { data, loading, reload } = useApi("/library");
  const [q, setQ] = useState("");
  if (loading) return <Loading rows={5} />;
  const items = (data.items || []).filter((i) => !q || `${i.title} ${i.author} ${i.subject}`.toLowerCase().includes(q.toLowerCase()));

  const renew = async (id) => { const { data: r } = await api.post("/library/renew", { loan_id: id }); toast.success(`Renewed — due ${r.new_due}`); reload(); };

  return (
    <div>
      <PageHeader title="Library" description="Search the catalog, manage loans and access research databases." crumbs={["Services", "Library"]} />
      <Tabs defaultValue="catalog">
        <TabsList data-testid="library-tabs" className="flex-wrap h-auto"><TabsTrigger value="catalog">Catalog</TabsTrigger><TabsTrigger value="loans">My Loans</TabsTrigger><TabsTrigger value="databases">Databases</TabsTrigger></TabsList>

        <TabsContent value="catalog" className="mt-5">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title, author, subject…" className="mb-4 max-w-md" data-testid="library-search" />
          <div className="grid sm:grid-cols-2 gap-4">{items.map((i) => (
            <Card key={i.id} testid={`item-${i.id}`}><div className="flex justify-between"><div><p className="font-semibold text-primary text-sm">{i.title}</p><p className="text-xs text-muted-foreground">{i.author}</p></div><Tag color={i.available ? "green" : "red"}>{i.available ? "Available" : "Checked out"}</Tag></div>
              <p className="text-xs text-muted-foreground mt-2">{i.format} · {i.location} · {i.call}</p>
              <Button size="sm" variant="outline" className="mt-3" disabled={!i.available} onClick={() => toast.success("Item reserved (demo)")} data-testid={`reserve-${i.id}`}>{i.available ? "Reserve" : "Join hold list"}</Button>
            </Card>
          ))}</div>
        </TabsContent>

        <TabsContent value="loans" className="mt-5"><Card testid="loans"><div className="space-y-2">{data.loans.map((l) => (
          <div key={l.id} className="flex justify-between items-center border-b last:border-0 py-2.5"><div><p className="text-sm font-medium">{l.title}</p><p className="text-xs text-muted-foreground">Due {fmtDate(l.due)} · {l.renewals} renewals · Fine ${l.fine.toFixed(2)}</p></div><Button size="sm" variant="outline" onClick={() => renew(l.id)} data-testid={`renew-${l.id}`}>Renew</Button></div>
        ))}</div>
        {data.reservations?.length > 0 && <div className="mt-4 pt-4 border-t"><p className="text-xs font-semibold text-primary mb-2">Study Room Reservations</p>{data.reservations.map((r, i) => <p key={i} className="text-sm text-slate-600">{r.room} — {fmtDate(r.date)}</p>)}</div>}
        </Card></TabsContent>

        <TabsContent value="databases" className="mt-5"><div className="grid sm:grid-cols-2 gap-4">{data.databases.map((d, i) => (
          <Card key={i} testid={`db-${i}`}><p className="font-semibold text-primary text-sm">{d.name}</p><p className="text-sm text-muted-foreground mt-1">{d.desc}</p><Button size="sm" variant="outline" className="mt-3" onClick={() => toast.info("Opening database (demo)")}>Access</Button></Card>
        ))}</div></TabsContent>
      </Tabs>
    </div>
  );
}
