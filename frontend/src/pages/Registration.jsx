import { useState } from "react";
import { api } from "@/lib/api";
import { useApi, PageHeader, Card, Loading, Tag, statusColor } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";

export default function Registration() {
  const { data, loading, reload } = useApi("/registration");
  const [q, setQ] = useState("");
  if (loading) return <Loading rows={5} />;
  const registered = data.registered || [];
  const inCart = (id) => (data.cart || []).some((c) => c.id === id);
  const isReg = (id) => registered.some((r) => r.id === id);

  const addCart = async (id) => { try { const { data: r } = await api.post("/registration/cart", { section_id: id }); toast.success(r.conflict ? `Added — but ${r.conflict}` : "Added to cart"); reload(); } catch (e) { toast.error(e.response?.data?.detail || "Failed"); } };
  const register = async (id) => { const { data: r } = await api.post("/registration/register", { section_id: id }); toast.success(r.status === "waitlisted" ? `Waitlisted (position ${r.position})` : "Registered!"); reload(); };
  const drop = async (id) => { await api.post("/registration/drop", { section_id: id }); toast.success("Dropped"); reload(); };

  const catalog = (data.catalog || []).filter((c) => !q || `${c.code} ${c.title} ${c.instructor}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <PageHeader title="Registration" description="Search the Spring 2027 catalog, plan your schedule, and enroll." crumbs={["Academics", "Registration"]} />
      {data.holds?.map((h, i) => (
        <div key={i} className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-4 flex items-start gap-3" data-testid="reg-hold">
          <AlertTriangle className="h-5 w-5 text-amber-700 mt-0.5" /><div><p className="font-semibold text-amber-800 text-sm">{h.type}</p><p className="text-sm text-amber-900">{h.desc}</p></div>
        </div>
      ))}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card title="Course Catalog — Spring 2027" testid="catalog">
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by code, title, or instructor…" className="mb-4" data-testid="catalog-search" />
            <div className="space-y-3">
              {catalog.map((s) => (
                <div key={s.id} className="rounded-lg border p-4" data-testid={`section-${s.id}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div><div className="flex items-center gap-2"><span className="font-bold text-primary text-sm">{s.code}</span><Tag color={s.seats > 0 ? "green" : "red"}>{s.seats > 0 ? `${s.seats} seats` : "Full — waitlist"}</Tag></div>
                      <p className="text-sm text-slate-800">{s.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{s.instructor} · {s.credits} cr · {s.days} {s.time} · {s.modality}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">Prereq: {s.prereq}</p>
                    </div>
                    <div className="shrink-0">
                      {isReg(s.id) ? <Tag color="green">Enrolled</Tag> : inCart(s.id) ? <Button size="sm" onClick={() => register(s.id)} className="ald-navy text-white" data-testid={`register-${s.id}`}>{s.seats > 0 ? "Register" : "Join waitlist"}</Button> : <Button size="sm" variant="outline" onClick={() => addCart(s.id)} data-testid={`add-cart-${s.id}`}>Add to cart</Button>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title={`Cart (${(data.cart || []).length})`} testid="reg-cart">
            {(data.cart || []).length === 0 ? <p className="text-sm text-muted-foreground">Your cart is empty.</p> : (
              <div className="space-y-2">{data.cart.map((c) => (
                <div key={c.id} className="border-b last:border-0 pb-2">
                  <div className="flex items-center justify-between text-sm">
                    <div><p className="font-medium">{c.code}</p><p className="text-xs text-muted-foreground">{c.days} {c.time}</p></div>
                    <Button size="sm" className="ald-navy text-white h-7" onClick={() => register(c.id)} data-testid={`cart-register-${c.id}`}>Register</Button>
                  </div>
                  {c.conflict && <p className="mt-1 text-xs text-amber-700 flex items-center gap-1" data-testid={`cart-conflict-${c.id}`}><AlertTriangle className="h-3 w-3" />{c.conflict}</p>}
                </div>
              ))}</div>
            )}
          </Card>
          <Card title="My Schedule" testid="reg-schedule">
            {registered.length === 0 ? <p className="text-sm text-muted-foreground">No Spring 2027 courses yet.</p> : (
              <div className="space-y-2">{registered.map((r) => (
                <div key={r.id} className="flex items-center justify-between border-b last:border-0 pb-2">
                  <div className="text-sm"><p className="font-medium">{r.code} <Tag color={statusColor(r.reg_status)}>{r.reg_status}</Tag></p><p className="text-xs text-muted-foreground">{r.days} {r.time}</p></div>
                  <AlertDialog><AlertDialogTrigger asChild><Button size="sm" variant="ghost" className="h-7 text-red-600" data-testid={`drop-${r.id}`}>Drop</Button></AlertDialogTrigger>
                    <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Drop {r.code}?</AlertDialogTitle><AlertDialogDescription>This removes the course from your Spring 2027 schedule. You can re-register while seats remain.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => drop(r.id)} className="bg-red-600" data-testid={`confirm-drop-${r.id}`}>Drop Course</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
                  </AlertDialog>
                </div>
              ))}</div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
