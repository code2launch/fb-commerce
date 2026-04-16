"use client";
import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useTheme } from "next-themes";
import { jwtDecode } from "jwt-decode";
import { useAppDispatch, useAppSelector } from "@/app/redux/hooks";
import { logout } from "@/app/redux/features/auth/authSlice";
import { LayoutDashboard, Package, ShoppingCart, Users, Settings, LogOut, Sun, Moon, ChevronRight, Home, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState } from "react";

export default function PrivateLayout({ children }: { children: React.ReactNode }) {
  const { accessToken, user } = useAppSelector(s => s.auth);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (!accessToken) { router.replace("/login"); return; }
    try {
      const u = jwtDecode<{ role: string }>(accessToken);
      if (pathname.startsWith("/admin") && u.role !== "ADMIN") router.replace("/dashboard");
    } catch { router.replace("/login"); }
  }, [accessToken, pathname, router]);

  if (!accessToken) return null;

  const isAdmin = user?.role === "ADMIN";

  const adminLinks = [
    { href: "/admin", label: "Dashboard", icon: BarChart3 },
    { href: "/admin/products", label: "Products", icon: Package },
    { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ];
  const customerLinks = [
    { href: "/dashboard", label: "My Orders", icon: ShoppingCart },
  ];
  const links = isAdmin ? adminLinks : customerLinks;

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className={cn("flex flex-col border-r border-border bg-sidebar transition-all duration-300 shrink-0", collapsed ? "w-16" : "w-56")}>
        {/* Logo */}
        <div className="flex items-center gap-2 px-4 h-16 border-b border-border">
          <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center shrink-0">
            <span className="text-primary-foreground font-black text-xs">S</span>
          </div>
          {!collapsed && <span className="font-bold text-sm">ShopBD {isAdmin ? "Admin" : ""}</span>}
        </div>

        {/* Nav */}
        <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== "/admin" && href !== "/dashboard" && pathname.startsWith(href));
            return (
              <Link key={href} href={href} className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                active ? "bg-primary text-primary-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent"
              )}>
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && label}
              </Link>
            );
          })}
        </nav>

        {/* Bottom actions */}
        <div className="p-2 border-t border-border space-y-0.5">
          <Link href="/" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent transition-colors">
            <Home className="h-4 w-4 shrink-0" />{!collapsed && "Back to Store"}
          </Link>
          <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent transition-colors">
            {theme === "dark" ? <Sun className="h-4 w-4 shrink-0" /> : <Moon className="h-4 w-4 shrink-0" />}
            {!collapsed && "Toggle Theme"}
          </button>
          <button onClick={() => dispatch(logout())}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-destructive hover:bg-sidebar-accent transition-colors">
            <LogOut className="h-4 w-4 shrink-0" />{!collapsed && "Logout"}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border flex items-center gap-3 px-4 bg-background sticky top-0 z-10">
          <button onClick={() => setCollapsed(c => !c)} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
            <ChevronRight className={cn("h-4 w-4 transition-transform", !collapsed && "rotate-180")} />
          </button>
          <h1 className="font-semibold capitalize">{pathname.split("/").filter(Boolean).pop()?.replace("-", " ") || "Dashboard"}</h1>
          <div className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
            <span className="hidden sm:block">{user?.role}</span>
            <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
              {String(user?.role ?? "?")[0]}
            </div>
          </div>
        </header>
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
