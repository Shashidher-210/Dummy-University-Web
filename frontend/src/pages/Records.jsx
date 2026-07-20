import { useApi, PageHeader, Card, Loading, Tag, statusColor, EmptyState } from "@/components/common";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { downloadFile } from "@/lib/api";

const STMAP = { completed: "green", in_progress: "amber", planned: "blue", not_started: "gray" };

export default function Records() {
  const { data, loading } = useApi("/records");
  if (loading) return <Loading rows={5} />;
  if (data?.empty) return <><PageHeader title="Grades & Records" crumbs={["Academics"]} /><EmptyState text="No academic records for this account." /></>;

  return (
    <div>
      <PageHeader title="Grades & Records" description="Degree progress, term grades, transcripts and the academic calendar." crumbs={["Academics", "Records"]}
        action={<Button variant="outline" onClick={async () => { const t = toast.loading("Generating transcript…"); try { await downloadFile(`/documents/sample?filename=Aldenwood_Unofficial_Transcript.pdf&title=Unofficial Transcript&kind=Transcript`, "transcript.pdf"); toast.success("Transcript downloaded", { id: t }); } catch { toast.error("Download failed", { id: t }); } }} data-testid="download-transcript"><Download className="h-4 w-4 mr-2" />Transcript PDF</Button>} />
      <Tabs defaultValue="progress">
        <TabsList data-testid="records-tabs" className="flex-wrap h-auto"><TabsTrigger value="progress">Degree Progress</TabsTrigger><TabsTrigger value="grades">Term Grades</TabsTrigger><TabsTrigger value="calendar">Academic Calendar</TabsTrigger></TabsList>

        <TabsContent value="progress" className="mt-5">
          <Card testid="degree-progress">
            <div className="flex items-center justify-between mb-4"><div><p className="text-sm text-muted-foreground">Master of Science in Information Technology</p><p className="text-xs text-muted-foreground">On track · Expected May 2027</p></div><div className="text-right"><p className="text-2xl font-bold text-primary">{data.degree.completed}/{data.degree.total_required}</p><p className="text-xs text-muted-foreground">credits</p></div></div>
            <Progress value={(data.degree.completed / data.degree.total_required) * 100} className="h-2 mb-6" />
            <div className="space-y-5">{data.degree.categories.map((cat, i) => (
              <div key={i}><div className="flex justify-between mb-2"><p className="font-semibold text-sm text-primary">{cat.name}</p><span className="text-xs text-muted-foreground">{cat.done}/{cat.required} cr</span></div>
                <div className="space-y-1.5">{cat.courses.map((c, j) => (
                  <div key={j} className="flex items-center justify-between text-sm border-b last:border-0 py-1.5"><span className="text-slate-700">{c.code} — {c.title}</span><Tag color={STMAP[c.status]}>{c.status.replace("_", " ")}</Tag></div>
                ))}</div>
              </div>
            ))}</div>
          </Card>
        </TabsContent>

        <TabsContent value="grades" className="mt-5"><div className="space-y-4">
          {data.term_grades.map((t, i) => (
            <Card key={i} title={t.term} action={<span className="text-xs text-muted-foreground">Term GPA {t.gpa}</span>} testid={`term-${i}`}>
              <table className="w-full text-sm"><thead><tr className="text-left text-xs text-muted-foreground border-b"><th className="pb-2">Course</th><th className="pb-2">Credits</th><th className="pb-2 text-right">Grade</th></tr></thead>
                <tbody>{t.courses.map((c, j) => <tr key={j} className="border-b last:border-0"><td className="py-2">{c.code} — {c.title}</td><td>{c.credits}</td><td className="text-right font-semibold text-primary">{c.grade}</td></tr>)}</tbody></table>
            </Card>
          ))}
          <p className="text-xs text-muted-foreground">Cumulative GPA: <b className="text-primary">{data.gpa}</b> · Standing: {data.standing}</p>
        </div></TabsContent>

        <TabsContent value="calendar" className="mt-5"><Card testid="academic-calendar">
          <div className="space-y-2">{data.calendar.map((e, i) => (
            <div key={i} className="flex items-center justify-between border-b last:border-0 py-2"><div><p className="text-sm font-medium text-slate-800">{e.title}</p><Tag color={statusColor(e.type)}>{e.type}</Tag></div><span className="text-sm text-muted-foreground">{e.date}</span></div>
          ))}</div>
        </Card></TabsContent>
      </Tabs>
    </div>
  );
}
