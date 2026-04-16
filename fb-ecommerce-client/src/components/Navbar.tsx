"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { ShoppingCart, Sun, Moon, Menu, X, Search, User, LogOut, LayoutDashboard } from "lucide-react";
import { useState, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/app/redux/hooks";
import { logout } from "@/app/redux/features/auth/authSlice";
import { selectCartCount } from "@/app/redux/features/cart/cartSlice";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";

const navLinks = [
  { title: "Shop", href: "/products" },
  { title: "Categories", href: "/products?view=categories" },
  { title: "Track Order", href: "/track-order" },
];

export default function Navbar() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const cartCount = useAppSelector(selectCartCount);
  const user = useAppSelector((s) => s.auth.user);

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  return (
    <header className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
      scrolled ? "bg-background/95 backdrop-blur-md shadow-sm border-b border-border" : "bg-transparent"
    )}>
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-black text-sm">S</span>
          </div>
          <span className="font-bold text-lg tracking-tight">ShopBD</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                pathname === l.href
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
            >
              {l.title}
            </Link>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          {/* Search */}
          <Link href="/products" className="hidden md:flex">
            <Button variant="ghost" size="icon" aria-label="Search">
              <Search className="h-4 w-4" />
            </Button>
          </Link>

          {/* Theme toggle */}
          {mounted && (
            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle theme"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark"
                ? <Sun className="h-4 w-4 text-yellow-400" />
                : <Moon className="h-4 w-4" />}
            </Button>
          )}

          {/* Cart */}
          <Link href="/cart">
            <Button variant="ghost" size="icon" className="relative" aria-label="Cart">
              <ShoppingCart className="h-4 w-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </Button>
          </Link>

          {/* Auth */}
          {user ? (
            <div className="hidden md:flex items-center gap-1">
              {user.role === "ADMIN" && (
                <Link href="/admin">
                  <Button variant="ghost" size="sm" className="gap-1.5">
                    <LayoutDashboard className="h-3.5 w-3.5" /> Admin
                  </Button>
                </Link>
              )}
              {user.role === "CUSTOMER" && (
                <Link href="/dashboard">
                  <Button variant="ghost" size="icon">
                    <User className="h-4 w-4" />
                  </Button>
                </Link>
              )}
              <Button variant="ghost" size="icon" onClick={() => dispatch(logout())} aria-label="Logout">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <Link href="/login" className="hidden md:block">
              <Button size="sm">Login</Button>
            </Link>
          )}

          {/* Hamburger */}
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-border bg-background/98 backdrop-blur-md px-4 pb-4 pt-2 space-y-1 animate-fade-in">
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} className={cn("block px-3 py-2.5 rounded-lg text-sm font-medium", pathname === l.href ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted")}>
              {l.title}
            </Link>
          ))}
          <div className="pt-2 border-t border-border mt-2">
            {user ? (
              <div className="space-y-1">
                {user.role === "ADMIN" && <Link href="/admin" className="block px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted">Admin Dashboard</Link>}
                {user.role === "CUSTOMER" && <Link href="/dashboard" className="block px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted">My Account</Link>}
                <button onClick={() => dispatch(logout())} className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-destructive hover:bg-muted">
                  Logout
                </button>
              </div>
            ) : (
              <Link href="/login" className="block">
                <Button className="w-full">Login</Button>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
