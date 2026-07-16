import { useSearchParams, Link } from "react-router-dom";
import { useApi, PageHeader, Card, Loading, EmptyState } from "@/components/common";
import { Search as SearchIcon } from "lucide-react";

const LABELS = { courses: "Courses", people: "People", forms: "Forms", library: "Library", events: "Events" };

export default function Search() {
  const [params] = useSearchParams();
  const q = params.get("q") || "";
  const { data, loading } = useApi(`/search?q=${encodeURIComponent(q)}`);
  const results = data?.results || {};
  const total = Object.values(results).reduce((a, b) => a + b.length, 0);

  return (
    <div>
      <PageHeader title="Search Results" description={`Results for "${q}"`} crumbs={["Search"]} />
      {loading ? <Loading rows={3} /> : total === 0 ? <Card><EmptyState text={`No results found for "${q}".`} /></Card> : (
        <div className="space-y-6" data-testid="search-results">
          {Object.entries(results).map(([group, items]) => (
            <Card key={group} title={`${LABELS[group] || group} (${items.length})`} testid={`search-${group}`}>
              <div className="space-y-1">{items.map((it) => (
                <Link key={it.id} to={it.route} className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-slate-50 text-sm" data-testid={`result-${it.id}`}>
                  <SearchIcon className="h-3.5 w-3.5 text-muted-foreground" /><span className="text-slate-700">{it.label}</span>
                </Link>
              ))}</div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
