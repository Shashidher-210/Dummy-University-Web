import { useState } from "react";
import { api } from "@/lib/api";
import { useApi, PageHeader, Card, Loading, Tag, statusColor, fmtDate } from "@/components/common";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { toast } from "sonner";

export default function Support() {
  const { data, loading, reload } = useApi("/tickets");
  const [sel, setSel] = useState(null);
  if (loading) return <Loading rows={5} />;

  const comment = async (id, body) => { await api.post(`/tickets/${id}/comment`, { body }); toast.success("Comment added"); reload(); };

  return (
    <div>
      <PageHeader title="Service Desk" description="Create and track IT and campus support tickets." crumbs={["Services", "Service Desk"]}
        action={<NewTicket categories={data.categories} onDone={reload} />} />
      <Tabs defaultValue="tickets">
        <TabsList data-testid="support-tabs"><TabsTrigger value="tickets">My Tickets</TabsTrigger><TabsTrigger value="kb">Knowledge Base</TabsTrigger></TabsList>

        <TabsContent value="tickets" className="mt-5"><Card className="p-0"><div className="divide-y" data-testid="ticket-list">
          {data.tickets.map((t) => (
            <button key={t.id} onClick={() => setSel(t)} className="w-full text-left px-4 py-3 hover:bg-slate-50" data-testid={`ticket-${t.id}`}>
              <div className="flex justify-between gap-3"><span className="font-medium text-sm text-primary">{t.subject}</span><Tag color={statusColor(t.status)}>{t.status}</Tag></div>
              <p className="text-xs text-muted-foreground mt-0.5">{t.id} · {t.category} · {t.priority} priority · {fmtDate(t.created)}</p>
            </button>
          ))}
        </div></Card></TabsContent>

        <TabsContent value="kb" className="mt-5"><div className="space-y-3">{data.knowledge.map((k) => (
          <Card key={k.id} testid={`kb-${k.id}`}><div className="flex justify-between"><p className="font-semibold text-primary text-sm">{k.title}</p><Tag color="blue">{k.category}</Tag></div><p className="text-sm text-slate-600 mt-1">{k.body}</p><p className="text-xs text-muted-foreground mt-2">{k.views.toLocaleString()} views</p></Card>
        ))}</div></TabsContent>
      </Tabs>

      <Dialog open={!!sel} onOpenChange={(o) => !o && setSel(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          {sel && <><DialogHeader><DialogTitle>{sel.subject}</DialogTitle></DialogHeader>
            <div className="flex flex-wrap gap-2"><Tag color={statusColor(sel.status)}>{sel.status}</Tag><Tag color="gray">{sel.id}</Tag><Tag color="blue">{sel.priority}</Tag></div>
            <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground mt-2"><p>Group: {sel.group}</p><p>Assigned: {sel.assigned}</p><p>SLA: {sel.sla}</p><p>Created: {fmtDate(sel.created)}</p></div>
            <p className="text-sm text-slate-700 mt-2">{sel.description}</p>
            <div className="mt-3"><p className="text-xs font-semibold text-primary mb-1">Activity Timeline</p><div className="space-y-1">{sel.history.map((h, i) => <p key={i} className="text-xs text-muted-foreground">{fmtDate(h.date)} — {h.to}</p>)}</div></div>
            {sel.resolution && <div className="mt-3 rounded bg-emerald-50 border border-emerald-200 p-2 text-xs text-emerald-800"><b>Resolution:</b> {sel.resolution}</div>}
            <div className="mt-3"><p className="text-xs font-semibold text-primary mb-1">Comments</p><div className="space-y-2">{(sel.comments || []).map((c, i) => <div key={i} className="rounded bg-slate-50 border p-2 text-xs"><b>{c.author}</b> · {fmtDate(c.date)}<p className="mt-0.5 text-slate-600">{c.body}</p></div>)}</div></div>
            <CommentBox onSubmit={(b) => { comment(sel.id, b); setSel({ ...sel, comments: [...(sel.comments || []), { author: "You", date: new Date().toISOString(), body: b }] }); }} />
          </>}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CommentBox({ onSubmit }) {
  const [b, setB] = useState("");
  return <div className="mt-3 flex gap-2"><Input value={b} onChange={(e) => setB(e.target.value)} placeholder="Add a comment…" data-testid="ticket-comment-input" /><Button className="ald-navy text-white" onClick={() => { if (b.trim()) { onSubmit(b); setB(""); } }} data-testid="ticket-comment-btn">Add</Button></div>;
}

function NewTicket({ categories, onDone }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ subject: "", category: "", urgency: "Medium", description: "", filename: "" });
  const submit = async () => { const { data } = await api.post("/tickets", f); toast.success(`Ticket ${data.id} created`); setOpen(false); onDone(); };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button className="ald-navy text-white" data-testid="new-ticket-btn"><Plus className="h-4 w-4 mr-2" />New Ticket</Button></DialogTrigger>
      <DialogContent><DialogHeader><DialogTitle>Create Support Ticket</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Category</Label><Select value={f.category} onValueChange={(v) => setF({ ...f, category: v })}><SelectTrigger className="mt-1" data-testid="ticket-category"><SelectValue placeholder="Select category" /></SelectTrigger><SelectContent>{categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
          <div><Label>Short description</Label><Input value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} className="mt-1" data-testid="ticket-subject" /></div>
          <div><Label>Urgency</Label><Select value={f.urgency} onValueChange={(v) => setF({ ...f, urgency: v })}><SelectTrigger className="mt-1"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Low">Low</SelectItem><SelectItem value="Medium">Medium</SelectItem><SelectItem value="High">High</SelectItem></SelectContent></Select></div>
          <div><Label>Details</Label><Textarea value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} className="mt-1" data-testid="ticket-description" /></div>
          <div><Label>Attachment (file name)</Label><Input value={f.filename} onChange={(e) => setF({ ...f, filename: e.target.value })} placeholder="e.g. screenshot.png" className="mt-1" data-testid="ticket-file" /></div>
        </div>
        <DialogFooter><Button className="ald-navy text-white" onClick={submit} disabled={!f.subject || !f.category} data-testid="ticket-submit">Submit Ticket</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
