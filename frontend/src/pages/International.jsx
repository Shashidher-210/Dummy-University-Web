import { useState } from "react";
import { api } from "@/lib/api";
import { useApi, PageHeader, Card, Loading, Tag, statusColor, fmtDate, EmptyState } from "@/components/common";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { ShieldCheck, FileLock2 } from "lucide-react";
import { toast } from "sonner";
import { downloadFile } from "@/lib/api";

export default function International() {
  const { data, loading, reload } = useApi("/international");
  if (loading) return <Loading rows={5} />;
  if (data?.empty) return <><PageHeader title="International Services" crumbs={["Profile"]} /><EmptyState text="No international record for this account." /></>;
  const p = data.profile;

  return (
    <div>
      <PageHeader title="International Student Services" description="University guidance on your F-1 status, documents and requests. Not legal advice." crumbs={["Profile", "International"]} />
      <Tabs defaultValue="status">
        <TabsList className="flex-wrap h-auto" data-testid="intl-tabs"><TabsTrigger value="status">Status</TabsTrigger><TabsTrigger value="documents">Documents</TabsTrigger><TabsTrigger value="requests">Requests</TabsTrigger><TabsTrigger value="faqs">FAQs</TabsTrigger></TabsList>

        <TabsContent value="status" className="mt-5 space-y-6">
          {p.alerts.map((a, i) => <div key={i} className={`rounded-lg border p-3 text-sm ${a.level === "warning" ? "bg-amber-50 border-amber-300 text-amber-900" : a.level === "success" ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-slate-50 border-slate-200 text-slate-700"}`} data-testid={`alert-${i}`}>{a.text}</div>)}
          <div className="grid sm:grid-cols-2 gap-6">
            <Card title="Immigration Status"><Info l="Citizenship" v={p.citizenship} /><Info l="Visa Type" v={p.visa_type} /><Info l="SEVIS ID" v={p.sevis_id} /><Info l="I-20 Status" v={p.i20_status} /><Info l="Advisor" v={p.advisor} /></Card>
            <Card title="Key Dates"><Info l="Program Start" v={p.program_start} /><Info l="Program End" v={p.program_end} /><Info l="Passport Expiry" v={p.passport_expiry} /><Info l="Visa Expiry" v={p.visa_expiry} /><Info l="Travel Signature" v={p.travel_signature_date} /></Card>
          </div>
          <Card title="Action Checklist" testid="intl-checklist"><div className="space-y-2">{p.checklist.map((c, i) => <div key={i} className="flex justify-between items-center border-b last:border-0 py-2"><span className="text-sm">{c.item}</span><Tag color={statusColor(c.status)}>{c.status.replace("_", " ")}</Tag></div>)}</div></Card>
        </TabsContent>

        <TabsContent value="documents" className="mt-5"><Card testid="intl-documents"><p className="text-xs text-muted-foreground mb-3 flex items-center gap-1.5"><FileLock2 className="h-3.5 w-3.5" />Sensitive numbers are masked. Downloads require confirmation.</p>
          <div className="space-y-2">{p.documents.map((d) => (
            <div key={d.id} className="flex justify-between items-center border-b last:border-0 py-2.5"><div><p className="text-sm font-medium text-slate-800">{d.name}</p><p className="text-xs text-muted-foreground">No. {d.number} · Issued {d.issued}</p></div><div className="flex items-center gap-2"><Tag color={statusColor(d.status)}>{d.status}</Tag><Button size="sm" variant="outline" onClick={async () => { const t = toast.loading("Opening secure document…"); try { await downloadFile(`/documents/sample?filename=${encodeURIComponent(d.name.replace(/\s/g, "_"))}.pdf&title=${encodeURIComponent(d.name)}&kind=Immigration Document`, "document.pdf"); toast.success("Document downloaded", { id: t }); } catch { toast.error("Download failed", { id: t }); } }} data-testid={`doc-${d.id}`}>View</Button></div></div>
          ))}</div>
        </Card></TabsContent>

        <TabsContent value="requests" className="mt-5 space-y-4">
          {(data.requests || []).length > 0 && <Card title="My Requests" testid="intl-my-requests"><div className="space-y-2">{data.requests.map((r) => <div key={r.id} className="flex justify-between border-b last:border-0 py-2"><div><p className="text-sm font-medium">{r.type}</p><p className="text-xs text-muted-foreground">{r.id} · {fmtDate(r.created)}</p></div><Tag color={statusColor(r.status)}>{r.status}</Tag></div>)}</div></Card>}
          <div className="grid sm:grid-cols-2 gap-4">{data.request_types.map((rt) => (
            <Card key={rt.id} testid={`req-${rt.id}`}><p className="font-semibold text-primary text-sm">{rt.name}</p><p className="text-sm text-slate-600 mt-1">{rt.desc}</p><p className="text-xs text-muted-foreground mt-2">Eligibility: {rt.eligibility}</p><RequestDialog type={rt.name} onDone={reload} /></Card>
          ))}</div>
        </TabsContent>

        <TabsContent value="faqs" className="mt-5"><div className="space-y-3">{data.faqs.map((f, i) => <Card key={i} testid={`faq-${i}`}><p className="font-semibold text-primary text-sm">{f.q}</p><p className="text-sm text-slate-600 mt-1">{f.a}</p><Tag color="blue">{f.cat}</Tag></Card>)}</div></TabsContent>
      </Tabs>
    </div>
  );
}

const Info = ({ l, v }) => <div className="flex justify-between py-1.5 border-b last:border-0 text-sm"><span className="text-muted-foreground">{l}</span><span className="font-medium">{v}</span></div>;

function RequestDialog({ type, onDone }) {
  const [open, setOpen] = useState(false); const [note, setNote] = useState(""); const [file, setFile] = useState(""); const [ack, setAck] = useState(false);
  const submit = async () => { await api.post("/international/request", { type, note, filename: file }); toast.success("Request submitted"); setOpen(false); onDone(); };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm" className="ald-navy text-white mt-3" data-testid={`start-req-${type.replace(/\s/g, "")}`}>Start Request</Button></DialogTrigger>
      <DialogContent><DialogHeader><DialogTitle>{type}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Details / reason</Label><Textarea value={note} onChange={(e) => setNote(e.target.value)} className="mt-1" data-testid="req-note" /></div>
          <div><Label>Supporting document (file name)</Label><Input value={file} onChange={(e) => setFile(e.target.value)} placeholder="e.g. i20-request.pdf" className="mt-1" data-testid="req-file" /></div>
          <label className="flex items-center gap-2 text-sm"><Checkbox checked={ack} onCheckedChange={setAck} data-testid="req-ack" />I acknowledge this is a university service request, not legal advice.</label>
        </div>
        <DialogFooter><Button className="ald-navy text-white" onClick={submit} disabled={!ack} data-testid="req-submit">Submit Request</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
