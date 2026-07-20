import { useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "@/lib/api";
import { downloadFile } from "@/lib/api";
import { useApi, PageHeader, Card, Loading, Tag, statusColor, fmtDate, EmptyState } from "@/components/common";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { CheckCircle2, Lock, Upload, FileText, Download, Paperclip } from "lucide-react";
import { toast } from "sonner";

export default function CourseDetail() {
  const { id } = useParams();
  const { data, loading, reload } = useApi(`/courses/${id}`);
  if (loading) return <Loading rows={5} />;
  if (!data) return null;
  const c = data.course;
  const subs = data.submissions || [];

  const completeModule = async (mid) => { await api.post(`/courses/${id}/module/${mid}/complete`); toast.success("Module marked complete"); reload(); };

  return (
    <div>
      <PageHeader title={`${c.code} — ${c.title}`} description={`${c.instructor} · ${c.schedule} · ${c.location}`} crumbs={["LMS", c.code]} />
      {c.status === "completed" && <div className="mb-4"><Tag color="gray">Read-only · Final grade {c.final_grade}</Tag></div>}
      <Tabs defaultValue="modules">
        <TabsList className="flex-wrap h-auto" data-testid="course-tabs">
          <TabsTrigger value="home">Home</TabsTrigger><TabsTrigger value="modules">Modules</TabsTrigger><TabsTrigger value="assignments">Assignments</TabsTrigger><TabsTrigger value="quizzes">Quizzes</TabsTrigger><TabsTrigger value="discussions">Discussions</TabsTrigger><TabsTrigger value="grades">Grades</TabsTrigger><TabsTrigger value="attendance">Attendance</TabsTrigger>
        </TabsList>

        <TabsContent value="home" className="mt-5"><Card><p className="text-sm text-slate-700">{c.description}</p><div className="mt-4"><Progress value={c.progress} className="h-2" /><p className="text-xs text-muted-foreground mt-1">{c.progress}% complete</p></div>{c.announcements?.[0] && <div className="mt-4 rounded-lg bg-slate-50 border p-3"><p className="text-xs font-semibold text-primary">Latest announcement</p><p className="text-sm mt-0.5">{c.announcements[0].title}</p></div>}</Card></TabsContent>

        <TabsContent value="modules" className="mt-5"><Card testid="modules-list"><div className="space-y-2">
          {c.modules.map((m) => (
            <div key={m.id} className={`rounded-lg border p-4 ${!m.released ? "opacity-60" : ""}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">{m.done ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : !m.released ? <Lock className="h-4 w-4 text-muted-foreground" /> : <FileText className="h-4 w-4 text-primary" />}<span className="font-medium text-sm text-slate-800">{m.title}</span></div>
                {m.released && !m.done && c.status === "current" && <Button size="sm" variant="outline" onClick={() => completeModule(m.id)} data-testid={`complete-${m.id}`}>Mark complete</Button>}
                {m.done && <Tag color="green">Completed</Tag>}
              </div>
              <ul className="mt-2 pl-6 text-xs text-muted-foreground list-disc space-y-0.5">{m.items.map((it, i) => <li key={i}>{it}</li>)}</ul>
            </div>
          ))}
        </div></Card></TabsContent>

        <TabsContent value="assignments" className="mt-5">
          <AssignmentsPanel assignments={data.assignments} subs={subs} isCurrent={c.status === "current"} onDone={reload} />
        </TabsContent>

        <TabsContent value="quizzes" className="mt-5"><div className="space-y-3">
          {data.quizzes.map((q) => <QuizCard key={q.id} q={q} disabled={c.status !== "current"} onDone={reload} />)}
        </div></TabsContent>

        <TabsContent value="discussions" className="mt-5"><div className="space-y-4">
          {data.discussions.map((d) => <DiscussionCard key={d.id} d={d} extra={(data.extra_posts || []).filter((p) => p.discussion_id === d.id)} onDone={reload} />)}
        </div></TabsContent>

        <TabsContent value="grades" className="mt-5"><Card testid="course-grades">
          {c.grades?.length ? <table className="w-full text-sm"><thead><tr className="text-left text-xs text-muted-foreground border-b"><th className="pb-2">Item</th><th className="pb-2">Category</th><th className="pb-2 text-right">Score</th></tr></thead><tbody>{c.grades.map((g, i) => <tr key={i} className="border-b last:border-0"><td className="py-2">{g.item}</td><td className="text-muted-foreground">{g.cat}</td><td className="text-right font-medium">{g.earned}/{g.max}</td></tr>)}</tbody></table> : <p className="text-sm text-muted-foreground">No graded items yet.</p>}
        </Card></TabsContent>

        <TabsContent value="attendance" className="mt-5"><Card testid="course-attendance">
          {c.attendance?.length ? <div className="space-y-2">{c.attendance.map((a, i) => <div key={i} className="flex justify-between text-sm border-b last:border-0 py-1.5"><span>{fmtDate(a.date)}</span><Tag color={statusColor(a.status)}>{a.status}</Tag></div>)}</div> : <p className="text-sm text-muted-foreground">No attendance records.</p>}
        </Card></TabsContent>
      </Tabs>
    </div>
  );
}

function AssignmentsPanel({ assignments, subs, isCurrent, onDone }) {
  const [filter, setFilter] = useState("all");
  const eff = (a) => (a.status === "graded" ? "graded" : subs.find((s) => s.assignment_id === a.id) ? "submitted" : "upcoming");
  const list = assignments.map((a) => ({ ...a, eff: eff(a) }));
  const order = { upcoming: 0, submitted: 1, graded: 2 };
  const filtered = list.filter((a) => filter === "all" || a.eff === filter).sort((x, y) => order[x.eff] - order[y.eff] || new Date(x.due) - new Date(y.due));
  const counts = { all: list.length, upcoming: list.filter((a) => a.eff === "upcoming").length, submitted: list.filter((a) => a.eff === "submitted").length, graded: list.filter((a) => a.eff === "graded").length };
  const FILTERS = [["all", "All"], ["upcoming", "Upcoming"], ["submitted", "Submitted"], ["graded", "Graded"]];
  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-4" data-testid="assignment-filters">
        {FILTERS.map(([k, l]) => (
          <button key={k} onClick={() => setFilter(k)} data-testid={`filter-${k}`} className={`px-3 py-1.5 rounded-full text-xs font-medium border ${filter === k ? "ald-navy text-white border-transparent" : "bg-card text-slate-600 border-border hover:border-accent"}`}>{l} ({counts[k]})</button>
        ))}
      </div>
      <div className="space-y-3">
        {filtered.length === 0 ? <Card><EmptyState text="No assignments in this filter." /></Card> : filtered.map((a) => {
          const sub = subs.find((s) => s.assignment_id === a.id);
          return (
            <Card key={a.id} testid={`assignment-${a.id}`}>
              <div className="flex items-start justify-between gap-4">
                <div><p className="font-semibold text-primary text-sm">{a.title}</p><p className="text-xs text-muted-foreground mt-0.5">{a.points} pts · Due {fmtDate(a.due)} · {a.type}</p><p className="text-sm text-slate-600 mt-2">{a.instructions}</p></div>
                <div className="text-right shrink-0">
                  {a.eff === "graded" ? <Tag color="green">Graded {a.grade}/{a.points}</Tag> : a.eff === "submitted" ? <Tag color="amber">Submitted</Tag> : <Tag color="blue">Upcoming</Tag>}
                </div>
              </div>
              {a.feedback && <div className="mt-3 rounded bg-emerald-50 border border-emerald-200 p-2 text-xs text-emerald-800"><b>Feedback:</b> {a.feedback}</div>}
              {a.files?.length > 0 && (
                <div className="mt-3 rounded-lg border border-border bg-slate-50 p-3" data-testid={`materials-${a.id}`}>
                  <p className="text-xs font-semibold text-primary flex items-center gap-1.5 mb-2"><Paperclip className="h-3.5 w-3.5" />Assignment Materials</p>
                  <div className="flex flex-wrap gap-2">
                    {a.files.map((f, i) => (
                      <button key={i} onClick={async () => { const t = toast.loading(`Preparing ${f.name}…`); try { await downloadFile(`/assignments/${a.id}/materials/${i}/download`, f.name); toast.success(`Downloaded ${f.name}`, { id: t }); } catch { toast.error("Download failed", { id: t }); } }} data-testid={`file-${a.id}-${i}`}
                        className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs hover:border-accent transition-colors">
                        <FileText className="h-3.5 w-3.5 text-primary" />
                        <span className="text-slate-700">{f.name}</span>
                        <Tag color={f.kind === "Rubric" ? "amber" : f.kind === "Template" ? "blue" : "green"}>{f.kind}</Tag>
                        <Download className="h-3 w-3 text-muted-foreground" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {sub && <p className="text-xs text-muted-foreground mt-2">Submitted {sub.filename} on {fmtDate(sub.submitted_at)}</p>}
              {isCurrent && a.eff !== "graded" && <SubmitDialog aid={a.id} allowed={a.allowed} onDone={onDone} submitted={!!sub} />}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function SubmitDialog({ aid, allowed, onDone, submitted }) {
  const [text, setText] = useState(""); const [file, setFile] = useState(""); const [open, setOpen] = useState(false); const [busy, setBusy] = useState(false);
  const submit = async () => { setBusy(true); try { await api.post(`/assignments/${aid}/submit`, { text, filename: file || "submission.pdf" }); toast.success("Assignment submitted"); setOpen(false); onDone(); } catch { toast.error("Failed"); } finally { setBusy(false); } };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm" className="ald-navy text-white mt-3" data-testid={`submit-btn-${aid}`}><Upload className="h-3.5 w-3.5 mr-1.5" />{submitted ? "Resubmit" : "Submit"}</Button></DialogTrigger>
      <DialogContent><DialogHeader><DialogTitle>Submit Assignment</DialogTitle></DialogHeader>
        <p className="text-xs text-muted-foreground">Allowed: {allowed}</p>
        <div><Label>File name</Label><input value={file} onChange={(e) => setFile(e.target.value)} placeholder="e.g. zero-trust-design.pdf" className="w-full border rounded-md px-3 py-2 text-sm mt-1" data-testid="submit-filename" /></div>
        <div><Label>Notes (optional)</Label><Textarea value={text} onChange={(e) => setText(e.target.value)} className="mt-1" data-testid="submit-text" /></div>
        <DialogFooter><Button onClick={submit} disabled={busy || !file} className="ald-navy text-white" data-testid="submit-confirm">Submit</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function QuizCard({ q, disabled, onDone }) {
  const [open, setOpen] = useState(false); const [ans, setAns] = useState({}); const [result, setResult] = useState(null);
  const submit = async () => { const { data } = await api.post(`/quizzes/${q.id}/attempt`, { answers: ans }); setResult(data); toast.success(`Scored ${data.score}/${data.max}`); onDone(); };
  return (
    <Card testid={`quiz-${q.id}`}>
      <div className="flex items-center justify-between"><div><p className="font-semibold text-primary text-sm">{q.title}</p><p className="text-xs text-muted-foreground">{q.points} pts · {q.time_limit} min</p></div>
        {q.status === "graded" ? <Tag color="green">Scored {q.score}/{q.points}</Tag> : result ? <Tag color="green">Scored {result.score}/{result.max}</Tag> : !disabled && q.questions?.length > 0 && (
          <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button size="sm" className="ald-navy text-white" data-testid={`start-quiz-${q.id}`}>Start Quiz</Button></DialogTrigger>
            <DialogContent className="max-h-[80vh] overflow-y-auto"><DialogHeader><DialogTitle>{q.title}</DialogTitle></DialogHeader>
              <div className="space-y-5">{q.questions.map((qq, i) => (
                <div key={qq.id}><p className="text-sm font-medium mb-2">{i + 1}. {qq.text}</p>
                  <RadioGroup value={String(ans[qq.id] ?? "")} onValueChange={(v) => setAns({ ...ans, [qq.id]: Number(v) })}>
                    {qq.options.map((o, oi) => <div key={oi} className="flex items-center gap-2"><RadioGroupItem value={String(oi)} id={`${qq.id}-${oi}`} data-testid={`q-${qq.id}-${oi}`} /><Label htmlFor={`${qq.id}-${oi}`} className="font-normal">{o}</Label></div>)}
                  </RadioGroup>
                </div>
              ))}</div>
              <DialogFooter><Button onClick={submit} disabled={Object.keys(ans).length < q.questions.length} className="ald-navy text-white" data-testid={`submit-quiz-${q.id}`}>Submit Quiz</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </Card>
  );
}

function DiscussionCard({ d, extra, onDone }) {
  const [body, setBody] = useState(""); const [busy, setBusy] = useState(false);
  const post = async () => { if (!body.trim()) return; setBusy(true); try { await api.post(`/discussions/${d.id}/post`, { body }); toast.success("Reply posted"); setBody(""); onDone(); } finally { setBusy(false); } };
  const posts = [...(d.posts || []), ...extra];
  return (
    <Card title={d.title} testid={`discussion-${d.id}`}>
      <div className="space-y-3">{posts.map((p, i) => (
        <div key={i} className="rounded-lg bg-slate-50 border p-3"><div className="flex justify-between"><span className="text-xs font-semibold text-primary">{p.author} <span className="text-muted-foreground font-normal">· {p.role}</span></span><span className="text-[11px] text-muted-foreground">{fmtDate(p.date)}</span></div><p className="text-sm text-slate-700 mt-1">{p.body}</p></div>
      ))}</div>
      <div className="mt-3 flex gap-2"><Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write a reply…" className="text-sm" data-testid={`reply-input-${d.id}`} /><Button onClick={post} disabled={busy} className="ald-navy text-white self-end" data-testid={`reply-btn-${d.id}`}>Post</Button></div>
    </Card>
  );
}
