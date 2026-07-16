import { useState } from "react";
import { api } from "@/lib/api";
import { useApi, PageHeader, Card, Loading, Tag, fmtDate, EmptyState } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Star, Trash2, Reply, PenSquare } from "lucide-react";
import { toast } from "sonner";

const FOLDERS = ["inbox", "sent", "drafts"];

export default function Mail() {
  const [folder, setFolder] = useState("inbox");
  const { data, loading, reload } = useApi(`/mail?folder=${folder}`);
  const [selected, setSelected] = useState(null);

  const action = async (id, body) => { await api.post(`/mail/${id}/action`, body); reload(); };
  const open = (m) => { setSelected(m); if (!m.read && folder === "inbox") action(m.id, { read: true }); };

  return (
    <div>
      <PageHeader title="University Mail" description="Your internal Aldenwood mailbox." crumbs={["Communication", "Mail"]}
        action={<ComposeDialog onDone={reload} />} />
      <div className="grid lg:grid-cols-3 gap-6">
        <div>
          <Card testid="mail-folders" className="p-0"><div className="p-2">
            {FOLDERS.map((f) => (
              <button key={f} onClick={() => { setFolder(f); setSelected(null); }} data-testid={`folder-${f}`}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm capitalize ${folder === f ? "bg-primary/5 text-primary font-semibold" : "text-slate-600 hover:bg-slate-50"}`}>
                {f}{f === "inbox" && data?.unread > 0 && <Tag color="amber">{data.unread}</Tag>}
              </button>
            ))}
          </div></Card>
        </div>
        <div className="lg:col-span-2">
          {loading ? <Loading /> : (data?.mail || []).length === 0 ? <Card><EmptyState text="No messages in this folder." /></Card> : (
            <Card className="p-0"><div className="divide-y divide-border" data-testid="mail-list">
              {data.mail.map((m) => (
                <button key={m.id} onClick={() => open(m)} className="w-full text-left px-4 py-3 hover:bg-slate-50 flex gap-3" data-testid={`mail-${m.id}`}>
                  {m.starred && <Star className="h-4 w-4 text-accent fill-accent shrink-0 mt-0.5" />}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between gap-2"><span className={`text-sm truncate ${!m.read ? "font-bold text-primary" : "text-slate-700"}`}>{folder === "inbox" ? m.from : m.to}</span><span className="text-[11px] text-muted-foreground shrink-0">{fmtDate(m.date)}</span></div>
                    <p className={`text-sm truncate ${!m.read ? "font-semibold" : ""}`}>{m.subject}</p>
                    <p className="text-xs text-muted-foreground truncate">{m.body}</p>
                  </div>
                </button>
              ))}
            </div></Card>
          )}
        </div>
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-2xl">
          {selected && <><DialogHeader><DialogTitle>{selected.subject}</DialogTitle></DialogHeader>
            <p className="text-sm text-muted-foreground">From: {selected.from || selected.email} · {fmtDate(selected.date)}</p>
            <div className="text-sm whitespace-pre-wrap text-slate-700 py-3 border-y">{selected.body}</div>
            <DialogFooter className="gap-2">
              <Button variant="outline" size="sm" onClick={() => { action(selected.id, { starred: !selected.starred }); setSelected({ ...selected, starred: !selected.starred }); }} data-testid="mail-star"><Star className="h-4 w-4 mr-1" />{selected.starred ? "Unstar" : "Star"}</Button>
              <Button variant="outline" size="sm" onClick={() => { action(selected.id, { trash: true }); setSelected(null); toast.success("Moved to trash"); }} data-testid="mail-delete" className="text-red-600"><Trash2 className="h-4 w-4 mr-1" />Delete</Button>
              <ComposeDialog onDone={reload} reply={selected} />
            </DialogFooter></>}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ComposeDialog({ onDone, reply }) {
  const [open, setOpen] = useState(false);
  const [to, setTo] = useState(reply?.email || ""); const [subject, setSubject] = useState(reply ? `Re: ${reply.subject}` : ""); const [body, setBody] = useState("");
  const send = async (draft) => { await api.post("/mail/send", { to, subject, body, draft }); toast.success(draft ? "Saved to drafts" : "Message sent"); setOpen(false); setTo(""); setSubject(""); setBody(""); onDone(); };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{reply ? <Button size="sm" className="ald-navy text-white" data-testid="mail-reply"><Reply className="h-4 w-4 mr-1" />Reply</Button> : <Button className="ald-navy text-white" data-testid="compose-btn"><PenSquare className="h-4 w-4 mr-2" />Compose</Button>}</DialogTrigger>
      <DialogContent><DialogHeader><DialogTitle>{reply ? "Reply" : "New Message"}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>To</Label><Input value={to} onChange={(e) => setTo(e.target.value)} placeholder="recipient@aldenwood.edu" className="mt-1" data-testid="compose-to" /></div>
          <div><Label>Subject</Label><Input value={subject} onChange={(e) => setSubject(e.target.value)} className="mt-1" data-testid="compose-subject" /></div>
          <div><Label>Message</Label><Textarea value={body} onChange={(e) => setBody(e.target.value)} rows={6} className="mt-1" data-testid="compose-body" /></div>
        </div>
        <DialogFooter><Button variant="outline" onClick={() => send(true)} data-testid="save-draft">Save Draft</Button><Button className="ald-navy text-white" onClick={() => send(false)} disabled={!to || !subject} data-testid="send-mail">Send</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
