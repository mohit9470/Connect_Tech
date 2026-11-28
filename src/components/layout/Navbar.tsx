"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  Shield,
  Users,
  X,
} from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

interface UserSessionState {
  id: string;
  name: string;
  email: string;
  role: "STUDENT" | "ADMIN";
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserSessionState | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated && data.user) setUser(data.user);
        }
      } catch {
        // Guests can use public discovery and assessments.
      } finally {
        setLoading(false);
      }
    }
    checkAuth();
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/login");
    router.refresh();
  }

  const links = [
    ...(user ? [{ href: "/dashboard", label: "Overview", icon: LayoutDashboard }] : []),
    { href: "/discover", label: "Find a peer", icon: Search },
    ...(user ? [{ href: "/requests", label: "Requests", icon: Users }] : []),
    { href: "/assessments", label: "Assessments", icon: BookOpen },
    ...(user?.role === "ADMIN" ? [{ href: "/admin", label: "Admin", icon: Shield }] : []),
  ];

  function navLink(href: string, label: string, Icon: typeof Search, mobile = false) {
    const active = pathname === href || pathname.startsWith(`${href}/`);
    return (
      <Link
        key={href}
        href={href}
        onClick={() => setMobileMenuOpen(false)}
        aria-current={active ? "page" : undefined}
        className={`${mobile ? "w-full justify-start px-4 py-3" : "px-3 py-2"} inline-flex items-center gap-2 rounded-xl text-sm font-semibold transition-colors ${active ? "border border-blue-200/70 bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"}`}
      >
        <Icon className={`h-4 w-4 ${active ? "text-blue-600" : "text-slate-500"}`} aria-hidden="true" />
        {label}
      </Link>
    );
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group inline-flex shrink-0 items-center gap-2.5" aria-label="Connect Tech home">
          <svg className="h-6 w-6 text-slate-900" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 17a7 7 0 0 1 14 0" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="12" cy="17" r="2" fill="var(--color-brand)" />
          </svg>
          <span className="text-base font-semibold tracking-[-0.035em] text-slate-900">Connect Tech</span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {links.map(({ href, label, icon }) => navLink(href, label, icon))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle />
          {!loading && (user ? (
            <>
              <Link href="/settings" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white py-1.5 pl-1.5 pr-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50">
                <Avatar name={user.name} size="sm" />
                <span className="max-w-28 truncate">{user.name.split(" ")[0]}</span>
                <Settings className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              </Link>
              <button onClick={handleLogout} title="Sign out" aria-label="Sign out" className="grid h-10 w-10 place-items-center rounded-xl text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700">
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-full px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100">Log in</Link>
              <Link href="/register" className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700">
                Join the exchange <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </>
          ))}
        </div>

        <ThemeToggle className="lg:hidden" />
        <button
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          className="grid h-11 w-11 place-items-center rounded-xl border border-slate-200 text-slate-700 transition-colors hover:bg-slate-50 lg:hidden"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div id="mobile-navigation" className="border-t border-slate-200 bg-white px-4 py-4 shadow-lg shadow-slate-900/5 lg:hidden">
          <nav aria-label="Mobile navigation" className="mx-auto flex max-w-7xl flex-col gap-1">
            {links.map(({ href, label, icon }) => navLink(href, label, icon, true))}
            {!loading && (user ? (
              <>
                {navLink("/settings", "Profile settings", Settings, true)}
                <button onClick={handleLogout} className="inline-flex w-full items-center gap-2 rounded-xl px-4 py-3 text-left text-sm font-semibold text-rose-700 hover:bg-rose-50"><LogOut className="h-4 w-4" />Sign out</button>
              </>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
                <Link href="/login" className="rounded-full border border-slate-200 px-4 py-3 text-center text-sm font-semibold text-slate-700">Log in</Link>
                <Link href="/register" className="rounded-full bg-blue-600 px-4 py-3 text-center text-sm font-semibold text-white">Join</Link>
              </div>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
