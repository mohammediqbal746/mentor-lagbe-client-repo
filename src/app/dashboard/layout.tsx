"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  GraduationCap,
  LayoutDashboard,
  BookOpen,
  Users,
  CreditCard,
  UserCog,
  Home,
  LogOut,
  Menu,
  X,
  PlusCircle,
  ShieldCheck,
  Loader2,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/sign-in");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading your dashboard...</p>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    toast.success("Signed out successfully!");
    router.push("/");
  };

  // Role-based sidebar links
  const studentLinks = [
    { name: "Student Overview", href: "/dashboard/student", icon: LayoutDashboard },
    { name: "Browse Tuitions", href: "/tuitions", icon: BookOpen },
    { name: "Upgrade to Pro", href: "/pricing", icon: Sparkles },
    { name: "Update Profile", href: "/dashboard/profile", icon: UserCog },
  ];

  const tutorLinks = [
    { name: "Tutor Overview", href: "/dashboard/tutor", icon: LayoutDashboard },
    { name: "Post New Tuition", href: "/dashboard/tutor/post", icon: PlusCircle },
    { name: "Applicants", href: "/dashboard/tutor/applicants", icon: Users },
    { name: "Upgrade to Pro", href: "/pricing", icon: Sparkles },
    { name: "Update Profile", href: "/dashboard/profile", icon: UserCog },
  ];

  const adminLinks = [
    { name: "Admin Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { name: "Moderate Tuitions", href: "/dashboard/admin/tuitions", icon: ShieldCheck },
    { name: "Manage Users", href: "/dashboard/admin/users", icon: Users },
    { name: "Transactions", href: "/dashboard/admin/transactions", icon: CreditCard },
    { name: "Update Profile", href: "/dashboard/profile", icon: UserCog },
  ];

  const links =
    user.role === "admin"
      ? adminLinks
      : user.role === "tutor"
      ? tutorLinks
      : studentLinks;

  return (
    <div className="min-h-screen flex bg-muted/20">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 border-r bg-background flex flex-col transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Brand */}
        <div className="h-16 flex items-center justify-between px-5 border-b">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-500 text-white">
              <GraduationCap className="h-4 w-4" />
            </div>
            <span className="text-lg font-extrabold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              MentorLagbe
            </span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* User Profile Summary */}
        <div className="p-4 border-b bg-muted/20">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 border">
              <AvatarImage src={user.image} alt={user.name} />
              <AvatarFallback className="bg-primary text-primary-foreground font-bold text-xs">
                {user.name?.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">{user.name}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <Badge variant="secondary" className="text-[10px] capitalize px-1.5 py-0">
                  {user.role}
                </Badge>
                {user.plan === "pro" && (
                  <Badge className="text-[10px] px-1.5 py-0 bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0">
                    PRO
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {links.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-3 border-t space-y-1">
          <Link href="/">
            <Button variant="ghost" className="w-full justify-start gap-2 text-muted-foreground">
              <Home className="h-4 w-4" /> Back to Home
            </Button>
          </Link>
          <Button
            variant="ghost"
            onClick={handleLogout}
            className="w-full justify-start gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Mobile Bar */}
        <header className="lg:hidden h-14 border-b bg-background flex items-center justify-between px-4 sticky top-0 z-30">
          <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(true)}>
            <Menu className="h-5 w-5" />
          </Button>
          <span className="font-bold text-sm capitalize">{user.role} Dashboard</span>
          <div className="w-9" />
        </header>

        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}