import { Link, useLocation } from "wouter";
import { Home, Briefcase, Users, Building2, User } from "lucide-react";

interface MobileNavProps {
  userId?: string;
}

export function MobileNav({ userId }: MobileNavProps) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: Home, label: "Home" },
    { href: "/network", icon: Users, label: "Network" },
    { href: "/jobs", icon: Briefcase, label: "Jobs" },
    { href: "/companies", icon: Building2, label: "Companies" },
    { href: userId ? `/profile/${userId}` : "/login", icon: User, label: "Profile" },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card border-t">
      <div className="flex items-center justify-around h-14">
        {navItems.map((item) => {
          const isActive = location === item.href || 
            (item.href.startsWith("/profile") && location.startsWith("/profile"));
          return (
            <Link key={item.href} href={item.href}>
              <button
                className={`flex flex-col items-center gap-0.5 p-2 ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
                data-testid={`mobile-nav-${item.label.toLowerCase()}`}
              >
                <item.icon className="h-5 w-5" />
                <span className="text-[10px] font-medium">{item.label}</span>
              </button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
