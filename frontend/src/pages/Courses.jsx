import { Link } from "react-router-dom";
import { useApi, PageHeader, Card, Loading, Tag, statusColor } from "@/components/common";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export default function Courses() {
  const { data, loading } = useApi("/courses");
  const courses = data?.courses || [];
  const groups = { current: "Current Courses", completed: "Completed Courses" };

  return (
    <div>
      <PageHeader title="My Courses" description="Your learning management dashboard across all terms." crumbs={["Academics", "LMS"]} />
      {loading ? <Loading rows={4} /> : (
        <Tabs defaultValue="current">
          <TabsList data-testid="courses-tabs"><TabsTrigger value="current">Current</TabsTrigger><TabsTrigger value="completed">Completed</TabsTrigger></TabsList>
          {["current", "completed"].map((g) => (
            <TabsContent key={g} value={g} className="mt-5">
              <div className="grid sm:grid-cols-2 gap-4">
                {courses.filter((c) => c.status === g).map((c) => (
                  <Link to={`/lms/${c.id}`} key={c.id} data-testid={`course-${c.id}`} className="bg-card border border-border rounded-xl p-5 hover:border-accent transition-colors block">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-primary">{c.code}</span>
                      {c.final_grade ? <Tag color="green">Grade {c.final_grade}</Tag> : <Tag color={statusColor(c.modality)}>{c.modality}</Tag>}
                    </div>
                    <p className="font-medium text-slate-800 text-sm">{c.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">{c.instructor} · {c.credits} cr · {c.term}</p>
                    {c.status === "current" && <><p className="text-xs text-muted-foreground mt-1">{c.schedule} · {c.location}</p><div className="mt-3"><Progress value={c.progress} className="h-1.5" /><p className="text-[11px] text-muted-foreground mt-1">{c.progress}% complete</p></div></>}
                  </Link>
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  );
}
