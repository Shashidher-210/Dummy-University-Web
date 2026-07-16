import { useState } from "react";
import { api } from "@/lib/api";
import { useApi, PageHeader, Card, Loading, Tag, statusColor, fmtDate } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { CalendarPlus, MapPin, Video, Clock } from "lucide-react";
import { toast } from "sonner";

export default function Appointments() {
  const { data, loading, reload } = useApi("/appointments");
  if (loading) return <Loading rows={4} />;
  const appts = data.appointments || [];
  const upcoming = appts.filter((a) => a.status === "upcoming");
  const past = appts.filter((a) => a.status !== "upcoming");

  const cancel = async (id) => { await api.post(`/appointments/${id}/cancel`); toast.success("Appointment cancelled"); reload(); };

  return (
    <div>
      <PageHeader title="Appointments" description="Book and manage meetings with advisors, faculty and campus staff." crumbs={["Communication", "Appointments"]}
        action={<BookDialog staff={data.staff} onDone={reload} />} />
      <div className="grid lg:grid-cols-2 gap-6">
        <Card title="Upcoming" testid="upcoming-appts">
          {upcoming.length === 0 ? <p className="text-sm text-muted-foreground">No upcoming appointments.</p> : <div className="space-y-3">{upcoming.map((a) => (
            <div key={a.id} className="rounded-lg border p-4" data-testid={`appt-${a.id}`}>
              <div className="flex justify-between"><p className="font-semibold text-primary text-sm">{a.with}</p><Tag color="amber">{a.type}</Tag></div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1"><Clock className="h-3 w-3" />{fmtDate(a.date)} · {new Date(a.date).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })} · {a.duration} min</p>
              <p className="text-xs text-muted-foreground flex items-center gap-1">{a.format === "Video" ? <Video className="h-3 w-3" /> : <MapPin className="h-3 w-3" />}{a.location}</p>
              {a.reason && <p className="text-xs text-slate-600 mt-1">Reason: {a.reason}</p>}
              <AlertDialog><AlertDialogTrigger asChild><Button size="sm" variant="ghost" className="text-red-600 h-7 mt-2 px-0" data-testid={`cancel-${a.id}`}>Cancel</Button></AlertDialogTrigger>
                <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Cancel appointment?</AlertDialogTitle><AlertDialogDescription>This cancels your meeting with {a.with}.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Keep</AlertDialogCancel><AlertDialogAction onClick={() => cancel(a.id)} className="bg-red-600" data-testid={`confirm-cancel-${a.id}`}>Cancel it</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
              </AlertDialog>
            </div>
          ))}</div>}
        </Card>
        <Card title="Past & Cancelled" testid="past-appts">
          <div className="space-y-2">{past.map((a) => (
            <div key={a.id} className="flex justify-between items-center border-b last:border-0 py-2"><div><p className="text-sm font-medium">{a.with}</p><p className="text-xs text-muted-foreground">{a.type} · {fmtDate(a.date)}</p></div><Tag color={statusColor(a.status)}>{a.status}</Tag></div>
          ))}</div>
        </Card>
      </div>
    </div>
  );
}

function BookDialog({ staff, onDone }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ with: "", type: "Academic Advising", date: "", format: "In-Person", reason: "" });
  const book = async () => { await api.post("/appointments/book", f); toast.success("Appointment booked"); setOpen(false); onDone(); };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button className="ald-navy text-white" data-testid="book-btn"><CalendarPlus className="h-4 w-4 mr-2" />Book Appointment</Button></DialogTrigger>
      <DialogContent><DialogHeader><DialogTitle>Book an Appointment</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Staff member</Label><Select value={f.with} onValueChange={(v) => setF({ ...f, with: v })}><SelectTrigger className="mt-1" data-testid="book-staff"><SelectValue placeholder="Select staff" /></SelectTrigger><SelectContent>{staff.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
          <div><Label>Type</Label><Input value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })} className="mt-1" data-testid="book-type" /></div>
          <div><Label>Date &amp; time</Label><Input type="datetime-local" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} className="mt-1" data-testid="book-date" /></div>
          <div><Label>Format</Label><Select value={f.format} onValueChange={(v) => setF({ ...f, format: v })}><SelectTrigger className="mt-1"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="In-Person">In-Person</SelectItem><SelectItem value="Video">Video</SelectItem></SelectContent></Select></div>
          <div><Label>Reason</Label><Textarea value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} className="mt-1" data-testid="book-reason" /></div>
        </div>
        <DialogFooter><Button className="ald-navy text-white" onClick={book} disabled={!f.with || !f.date} data-testid="confirm-book">Confirm Booking</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
