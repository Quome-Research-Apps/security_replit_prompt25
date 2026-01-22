import { Link, useLocation } from "wouter";
import { Search, Home, Briefcase, Users, Building2, Bell, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ThemeToggle } from "./theme-toggle";
import { useState } from "react";
import type { User } from "@shared/schema";

interface HeaderProps {
  currentUser?: User | null;
  onSearch?: (query: string) => void;
}

export function Header({ currentUser, onSearch }: HeaderProps) {
  const [location] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const navItems = [
    { href: "/", icon: Home, label: "Home" },
    { href: "/network", icon: Users, label: "My Network" },
    { href: "/jobs", icon: Briefcase, label: "Jobs" },
    { href: "/companies", icon: Building2, label: "Companies" },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim() && onSearch) {
      onSearch(searchQuery.trim());
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-card border-b">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-4">
        <Link href="/" data-testid="link-home-logo">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">P</span>
            </div>
            <span className="hidden md:block font-semibold text-lg">ProConnect</span>
          </div>
        </Link>

        <form onSubmit={handleSearch} className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search people, jobs, companies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-secondary border-0"
              data-testid="input-search"
            />
          </div>
        </form>

        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <Button
                  variant="ghost"
                  className={`flex flex-col items-center gap-0.5 h-auto py-2 px-3 ${
                    isActive ? "text-primary border-b-2 border-primary rounded-none" : "text-muted-foreground"
                  }`}
                  data-testid={`nav-${item.label.toLowerCase().replace(" ", "-")}`}
                >
                  <item.icon className="h-5 w-5" />
                  <span className="text-xs font-medium">{item.label}</span>
                </Button>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="hidden md:flex" data-testid="button-messages">
            <MessageSquare className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="hidden md:flex" data-testid="button-notifications">
            <Bell className="h-5 w-5" />
          </Button>
          <ThemeToggle />
          <Link href={currentUser?.id ? `/profile/${currentUser.id}` : "/login"}>
            <Avatar className="h-8 w-8 cursor-pointer" data-testid="avatar-user">
              <AvatarImage src={currentUser?.profilePhoto || undefined} />
              <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                {currentUser?.firstName ? `${currentUser.firstName[0]}${currentUser.lastName?.[0] || ''}` : 'U'}
              </AvatarFallback>
            </Avatar>
          </Link>
        </div>
      </div>
    </header>
  );
}
