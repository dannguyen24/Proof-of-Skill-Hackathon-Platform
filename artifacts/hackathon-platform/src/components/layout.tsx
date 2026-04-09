import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/context/auth";
import { Button } from "@/components/ui/button";
import {
  Activity,
  BarChart,
  Trophy,
  Users,
  Code,
  ClipboardList,
  UserSquare,
  Building2,
  LogOut,
  Rocket,
  Globe,
  Hammer,
} from "lucide-react";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { user, signOut } = useAuth();

  const recruiterNav = [
    { href: "/", label: "Dashboard", icon: Activity },
    { href: "/competitions", label: "My Challenges", icon: Trophy },
    { href: "/teams", label: "Teams", icon: Users },
    { href: "/submissions", label: "Submissions", icon: Code },
    { href: "/evaluations", label: "Evaluations", icon: ClipboardList },
    { href: "/applicants", label: "Talent Pool", icon: UserSquare },
    { href: "/recruiters", label: "Recruiters", icon: Building2 },
  ];

  const applicantNav = [
    { href: "/", label: "Dashboard", icon: Activity },
    { href: "/open-competitions", label: "Open Challenges", icon: Globe },
    { href: "/teams", label: "Teams", icon: Users },
    { href: "/submissions", label: "My Submissions", icon: Code },
    { href: "/applicants", label: "Peers", icon: UserSquare },
  ];

  const navItems = user?.role === "recruiter" ? recruiterNav : applicantNav;
  const initials = user ? user.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() : "?";

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-sidebar flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <div className="flex items-center gap-2.5 text-primary font-bold text-lg tracking-tight">
            <div className="h-7 w-7 rounded-lg bg-primary flex items-center justify-center">
              <Hammer className="h-4 w-4 text-white" />
            </div>
            BuildProof
          </div>
        </div>

        {/* Role Chip */}
        {user && (
          <div className="px-4 pt-3 pb-1">
            <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
              user.role === "recruiter"
                ? "border-indigo-200 text-indigo-700 bg-indigo-50"
                : "border-violet-200 text-violet-700 bg-violet-50"
            }`}>
              {user.role === "recruiter" ? <Building2 className="h-3 w-3" /> : <Rocket className="h-3 w-3" />}
              {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
            </div>
          </div>
        )}

        <nav className="flex-1 overflow-y-auto py-3">
          <ul className="space-y-0.5 px-3">
            {navItems.map((item) => {
              const active = location === item.href || (item.href !== "/" && location.startsWith(item.href));
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                    }`}
                  >
                    <item.icon className={`h-4 w-4 ${active ? "text-primary" : ""}`} />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User Footer */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3">
            <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold border ${
              user?.role === "recruiter"
                ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                : "bg-violet-50 border-violet-200 text-violet-700"
            }`}>
              {initials}
            </div>
            <div className="flex-1 min-w-0 text-xs">
              <p className="font-semibold truncate">{user?.name ?? "Guest"}</p>
              <p className="text-muted-foreground truncate">{user?.email ?? ""}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-destructive shrink-0"
              onClick={() => signOut()}
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden flex flex-col relative bg-background">
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
