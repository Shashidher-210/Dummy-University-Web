import { api } from "@/lib/api";
import { useApi, PageHeader, Card, Loading, Tag, statusColor, fmtDate } from "@/components/common";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { toast } from "sonner";

export default function Career() {
  const { data, loading, reload } = useApi("/career");
  if (loading) return <Loading rows={5} />;
  const saved = data.saved || [];

  const save = async (id) => { await api.post("/career/save", { job_id: id }); toast.success("Job saved"); reload(); };
  const apply = async (j) => { await api.post("/career/apply", { job: j.title, employer: j.employer }); toast.success("Application submitted"); reload(); };

  return (
    <div>
      <PageHeader title="Career Services" description="Discover jobs and internships, track applications and book advising." crumbs={["Services", "Career"]} />
      <Tabs defaultValue="jobs">
        <TabsList data-testid="career-tabs" className="flex-wrap h-auto"><TabsTrigger value="jobs">Jobs & Internships</TabsTrigger><TabsTrigger value="applications">Applications</TabsTrigger><TabsTrigger value="events">Events</TabsTrigger></TabsList>

        <TabsContent value="jobs" className="mt-5"><div className="space-y-3">{data.jobs.map((j) => (
          <Card key={j.id} testid={`job-${j.id}`}><div className="flex items-start justify-between gap-3">
            <div><div className="flex items-center gap-2"><p className="font-semibold text-primary text-sm">{j.title}</p><Tag color="blue">{j.type}</Tag></div><p className="text-sm text-slate-700">{j.employer} · {j.location}</p><p className="text-sm text-slate-600 mt-1">{j.desc}</p><p className="text-xs text-muted-foreground mt-1">Posted {fmtDate(j.posted)}</p></div>
            <div className="flex flex-col gap-2 shrink-0"><Button size="sm" className="ald-navy text-white" onClick={() => apply(j)} data-testid={`apply-${j.id}`}>Apply</Button><Button size="sm" variant="outline" onClick={() => save(j.id)} data-testid={`save-${j.id}`}>{saved.includes(j.id) ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}</Button></div>
          </div></Card>
        ))}</div></TabsContent>

        <TabsContent value="applications" className="mt-5"><Card testid="applications"><div className="space-y-2">{data.applications.map((a, i) => (
          <div key={i} className="flex justify-between items-center border-b last:border-0 py-2.5"><div><p className="text-sm font-medium">{a.job}</p><p className="text-xs text-muted-foreground">{a.employer} · {fmtDate(a.date)}</p></div><Tag color={statusColor(a.status)}>{a.status}</Tag></div>
        ))}</div></Card></TabsContent>

        <TabsContent value="events" className="mt-5"><div className="space-y-3">{data.events.map((e, i) => (
          <Card key={i} testid={`career-event-${i}`}><div className="flex justify-between"><div><p className="font-semibold text-primary text-sm">{e.title}</p><p className="text-xs text-muted-foreground">{e.location}</p></div><span className="text-sm text-muted-foreground">{fmtDate(e.date)}</span></div></Card>
        ))}</div></TabsContent>
      </Tabs>
    </div>
  );
}
