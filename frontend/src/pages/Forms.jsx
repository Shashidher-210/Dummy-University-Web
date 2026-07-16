import { useState } from "react";
import { api } from "@/lib/api";
import { useApi, PageHeader, Card, Loading, Tag, statusColor, fmtDate } from "@/components/common";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";

export default function Forms() {
  const { data, loading, reload } = useApi("/forms");
  const [q, setQ] = useState("");
  if (loading) return <Loading rows={5} />;
  const forms = (data.forms || []).filter((f) => !q || `${f.name} ${f.category}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <PageHeader title="Forms & Documents" description="Submit official university requests and track their status." crumbs={["Services", "Forms"]} />
      <Tabs defaultValue="catalog">
        <TabsList data-testid="forms-tabs"><TabsTrigger value="catalog">Form Catalog</TabsTrigger><TabsTrigger value="requests">My Requests</TabsTrigger></TabsList>

        <TabsContent value="catalog" className="mt-5">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search forms…" className="mb-4 max-w-md" data-testid="forms-search" />
          <div className="grid sm:grid-cols-2 gap-4">{forms.map((f) => (
            <Card key={f.id} testid={`form-${f.id}`}><div className="flex justify-between"><p className="font-semibold text-primary text-sm">{f.name}</p><Tag color="blue">{f.category}</Tag></div><p className="text-sm text-slate-600 mt-1">{f.desc}</p><p className="text-xs text-muted-foreground mt-2">Fee: {f.fee} · Processing: {f.processing}</p><FormDialog form={f} onDone={reload} /></Card>
          ))}</div>
        </TabsContent>

        <TabsContent value="requests" className="mt-5"><Card testid="my-requests">
          {(data.requests || []).length === 0 ? <p className="text-sm text-muted-foreground">You haven't submitted any requests yet.</p> : (
            <div className="space-y-2">{data.requests.map((r) => (
              <div key={r.id} className="border rounded-lg p-3"><div className="flex justify-between"><div><p className="text-sm font-medium">{r.form}</p><p className="text-xs text-muted-foreground">{r.id} · {r.category} · {fmtDate(r.created)}</p></div><Tag color={statusColor(r.status)}>{r.status}</Tag></div>
                <div className="mt-2 flex gap-3 text-xs text-muted-foreground">{r.timeline.map((t, i) => <span key={i}>● {t.status}</span>)}</div></div>
            ))}</div>
          )}
        </Card></TabsContent>
      </Tabs>
    </div>
  );
}

function FormDialog({ form, onDone }) {
  const [open, setOpen] = useState(false); const [note, setNote] = useState(""); const [sig, setSig] = useState(""); const [ack, setAck] = useState(false);
  const submit = async () => { const { data } = await api.post("/forms/submit", { form: form.name, category: form.category, note }); toast.success(`Request ${data.id} submitted`); setOpen(false); onDone(); };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm" className="ald-navy text-white mt-3" data-testid={`start-form-${form.id}`}>Start Request</Button></DialogTrigger>
      <DialogContent><DialogHeader><DialogTitle>{form.name}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Details / reason</Label><Textarea value={note} onChange={(e) => setNote(e.target.value)} className="mt-1" data-testid="form-note" /></div>
          <div><Label>Typed signature</Label><Input value={sig} onChange={(e) => setSig(e.target.value)} placeholder="Type your full legal name" className="mt-1" data-testid="form-signature" /></div>
          <label className="flex items-center gap-2 text-sm"><Checkbox checked={ack} onCheckedChange={setAck} data-testid="form-ack" />I certify the information provided is accurate.</label>
        </div>
        <DialogFooter><Button className="ald-navy text-white" onClick={submit} disabled={!ack || !sig} data-testid="form-submit">Submit Request</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
