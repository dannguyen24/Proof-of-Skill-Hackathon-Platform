import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { 
  Activity, 
  BarChart, 
  Trophy, 
  Users, 
  Code, 
  ClipboardList, 
  UserSquare, 
  Building2 
} from "lucide-react";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Command Center", icon: Activity },
    { href: "/competitions", label: "Competitions", icon: Trophy },
    { href: "/teams", label: "Teams", icon: Users },
    { href: "/submissions", label: "Submissions", icon: Code },
    { href: "/evaluations", label: "Evaluations", icon: ClipboardList },
    { href: "/applicants", label: "Applicants", icon: UserSquare },
    { href: "/recruiters", label: "Recruiters", icon: Building2 },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <div className="flex items-center gap-2 text-primary font-mono font-bold tracking-tight">
            <BarChart className="h-5 w-5" />
            <span>NEXUS PLATFORM</span>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto py-4">
          <ul className="space-y-1 px-3">
            {navItems.map((item) => {
              const active = location === item.href || (item.href !== "/" && location.startsWith(item.href));
              return (
                <li key={item.href}>
                  <Link 
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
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
        <div className="p-4 border-t border-border mt-auto">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-sm bg-secondary border border-border flex items-center justify-center font-mono text-xs">
              AD
            </div>
            <div className="text-xs">
              <p className="font-medium">System Admin</p>
              <p className="text-muted-foreground font-mono">STATUS: ONLINE</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden flex flex-col relative">
        {/* Top ambient glow */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent z-10"></div>
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
