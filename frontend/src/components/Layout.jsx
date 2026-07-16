import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { useApi } from "@/components/common";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from "@/components/ui/dropdown-menu";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Menu, Search, Bell, ChevronDown, GraduationCap, LogOut, User, Home, BookOpen, Library, CreditCard, LifeBuoy, Mail, Calendar, Plane, FileText, Briefcase, Building2, Heart, Users, Newspaper, ClipboardList, Award } from "lucide-react";

const NAV = [
  { label: "Home", to: "/home", icon: Home },
  { label: "Profile", icon: User, children: [["Overview", "/profile"], ["International Services", "/international"]] },
  { label: "Academics", icon: BookOpen, children: [["My Courses (LMS)", "/lms"], ["Registration", "/registration"], ["Grades & Records", "/records"]] },
  { label: "Communication", icon: Mail, children: [["University Mail", "/mail"], ["Appointments", "/appointments"], ["Directory", "/directory"], ["Notifications", "/notifications"]] },
  { label: "Money", icon: CreditCard, children: [["Financial Services", "/finance"]] },
  { label: "Services", icon: LifeBuoy, children: [["Service Desk", "/support"], ["Forms & Documents", "/forms"], ["Library", "/library"], ["Career Services", "/career"]] },
  { label: "Campus Life", icon: Building2, children: [["Housing, Dining & Events", "/campus"]] },
];

function NavList({ onNavigate }) {
  const loc = useLocation();
  return (
    <nav className="py-2" aria-label="Main">
      {NAV.map((item) => {
        if (!item.children) {
          const active = loc.pathname === item.to;
          return (
            <Link key={item.label} to={item.to} onClick={onNavigate} data-testid={`nav-${item.label.toLowerCase()}`}
              className={`flex items-center gap-3 px-5 py-2.5 text-sm font-medium ${active ? "bg-primary/5 text-primary border-r-2 border-accent" : "text-slate-700 hover:bg-slate-50"}`}>
              <item.icon className="h-4 w-4" />{item.label}
            </Link>
          );
        }
        const open = item.children.some((c) => c[1] === loc.pathname);
        return (
          <Collapsible key={item.label} defaultOpen={open}>
            <CollapsibleTrigger className="w-full flex items-center gap-3 px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50" data-testid={`navgroup-${item.label.toLowerCase()}`}>
              <item.icon className="h-4 w-4" />{item.label}<ChevronDown className="h-3.5 w-3.5 ml-auto" />
            </CollapsibleTrigger>
            <CollapsibleContent>
              {item.children.map(([label, to]) => {
                const active = loc.pathname === to;
                return (
                  <Link key={to} to={to} onClick={onNavigate} data-testid={`nav-${to.replace(/\//g, "")}`}
                    className={`flex items-center gap-3 pl-12 pr-5 py-2 text-sm ${active ? "text-primary font-semibold" : "text-slate-600 hover:bg-slate-50"}`}>
                    {label}
                  </Link>
                );
              })}
            </CollapsibleContent>
          </Collapsible>
        );
      })}
    </nav>
  );
}

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const { data: notif } = useApi("/notifications");
  const unread = notif?.unread || 0;

  const submitSearch = (e) => { e.preventDefault(); if (q.trim()) { nav(`/search?q=${encodeURIComponent(q)}`); setQ(""); } };
  const initials = (user?.name || "S").split(" ").map((x) => x[0]).slice(0, 2).join("");

  return (
    <div className="min-h-screen">
      <header className="ald-navy text-white sticky top-0 z-40 shadow-md">
        <div className="flex items-center gap-3 px-4 sm:px-6 h-16">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button className="p-2 -ml-2 rounded-md hover:bg-white/10" aria-label="Open menu" data-testid="menu-button"><Menu className="h-5 w-5" /></button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 p-0 overflow-y-auto">
              <div className="ald-navy text-white px-5 py-4 flex items-center gap-2">
                <GraduationCap className="h-6 w-6 text-accent" />
                <div><div className="font-serif-hero text-lg leading-tight">Aldenwood</div><div className="text-[11px] text-white/70">University Portal</div></div>
              </div>
              <NavList onNavigate={() => setOpen(false)} />
              <button onClick={logout} data-testid="nav-logout" className="w-full flex items-center gap-3 px-5 py-3 text-sm font-medium text-red-600 hover:bg-red-50 border-t"><LogOut className="h-4 w-4" />Log Out</button>
            </SheetContent>
          </Sheet>

          <Link to="/home" className="flex items-center gap-2 shrink-0">
            <GraduationCap className="h-7 w-7 text-accent" />
            <span className="font-serif-hero text-xl hidden sm:block">Aldenwood</span>
          </Link>

          <form onSubmit={submitSearch} className="flex-1 max-w-xl mx-auto relative hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
            <input value={q} onChange={(e) => setQ(e.target.value)} data-testid="global-search-input"
              placeholder="Search courses, people, forms, library…"
              className="w-full bg-white/10 border border-white/15 rounded-full pl-9 pr-4 py-2 text-sm placeholder:text-white/50 focus:bg-white/15 focus:outline-none" />
          </form>

          <button onClick={() => nav("/notifications")} className="relative p-2 rounded-md hover:bg-white/10 ml-auto sm:ml-0" aria-label="Notifications" data-testid="notification-bell">
            <Bell className="h-5 w-5" />
            {unread > 0 && <span className="absolute top-1 right-1 bg-accent text-primary text-[10px] font-bold rounded-full h-4 min-w-4 px-1 flex items-center justify-center">{unread}</span>}
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-2 p-1 rounded-full hover:bg-white/10" data-testid="profile-menu">
              <Avatar className="h-8 w-8 border border-white/20"><AvatarImage src={user?.is_demo ? "https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=80&h=80&fit=crop" : undefined} /><AvatarFallback className="bg-accent text-primary text-xs font-bold">{initials}</AvatarFallback></Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel><div className="text-sm font-semibold">{user?.name}</div><div className="text-xs text-muted-foreground font-normal">{user?.email}</div></DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => nav("/profile")} data-testid="menu-profile"><User className="h-4 w-4 mr-2" />My Profile</DropdownMenuItem>
              <DropdownMenuItem onClick={() => nav("/notifications")}><Bell className="h-4 w-4 mr-2" />Notifications</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout} data-testid="menu-logout" className="text-red-600"><LogOut className="h-4 w-4 mr-2" />Log Out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">{children}</main>
    </div>
  );
}
