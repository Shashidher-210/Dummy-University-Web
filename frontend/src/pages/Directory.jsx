import { useState } from "react";
import { useApi, PageHeader, Card, Loading, Tag } from "@/components/common";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, CalendarPlus } from "lucide-react";

export default function Directory() {
  const { data, loading } = useApi("/directory");
  const [q, setQ] = useState("");
  if (loading) return <Loading rows={5} />;
  const staff = (data.staff || []).filter((s) => !q || `${s.name} ${s.dept} ${s.title} ${s.expertise}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <PageHeader title="University Directory" description="Find faculty, advisors, and staff across Aldenwood." crumbs={["Communication", "Directory"]} />
      <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, department, or expertise…" className="mb-5 max-w-md" data-testid="directory-search" />
      <div className="grid sm:grid-cols-2 gap-4" data-testid="directory-list">
        {staff.map((s) => (
          <Card key={s.id} testid={`staff-${s.id}`}>
            <div className="flex items-start justify-between"><div><p className="font-semibold text-primary">{s.name}</p><p className="text-xs text-muted-foreground">{s.title}</p><Tag color="blue">{s.dept}</Tag></div></div>
            <p className="text-sm text-slate-600 mt-2">{s.bio}</p>
            <div className="mt-3 space-y-1 text-xs text-muted-foreground">
              <p className="flex items-center gap-1.5"><MapPin className="h-3 w-3" />{s.office} · {s.campus}</p>
              <p className="flex items-center gap-1.5"><Mail className="h-3 w-3" />{s.email}</p>
              <p className="flex items-center gap-1.5"><Phone className="h-3 w-3" />{s.phone}</p>
              <p>Office hours: {s.hours} · Languages: {s.languages}</p>
            </div>
            {s.book && <Link to="/appointments"><Button size="sm" variant="outline" className="mt-3" data-testid={`book-${s.id}`}><CalendarPlus className="h-3.5 w-3.5 mr-1.5" />Book appointment</Button></Link>}
          </Card>
        ))}
      </div>
    </div>
  );
}
