"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Users,
  Search,
  BookOpen,
  Shield,
  User,
  ArrowRight,
  LogOut,
  Menu,
  X,
  LayoutDashboard,
  Settings,
} from "lucide-react";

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
          if (data.authenticated && data.user) {
            setUser({
              id: data.user.id,
              name: data.user.name,
              email: data.user.email,
              role: data.user.role,
            });
          }
        }
      } catch {
        // Guest user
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

  const isActive = (path: string) => pathname === path;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white font-extrabold text-lg shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
            CT
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              Connect<span className="text-blue-600">Tech</span>
            </span>
            <span className="hidden sm:inline-block text-[10px] font-semibold uppercase tracking-wider text-slate-400 ml-2 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
              Peer Mentorship
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1">
          {user && (
            <Link
              href="/dashboard"
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl transition-all ${
                isActive("/dashboard")
                  ? "bg-blue-50 text-blue-600 font-bold"
                  : "text-slate-600 hover:text-blue-600 hover:bg-slate-50"
              }`}
            >
              <LayoutDashboard className="h-4 w-4 text-slate-400" />
              Dashboard
            </Link>
          )}

          <Link
            href="/discover"
            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl transition-all ${
              isActive("/discover")
                ? "bg-blue-50 text-blue-600 font-bold"
                : "text-slate-600 hover:text-blue-600 hover:bg-slate-50"
            }`}
          >
            <Search className="h-4 w-4 text-slate-400" />
            Discover Peers
          </Link>

          {user && (
            <Link
              href="/requests"
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl transition-all ${
                isActive("/requests")
                  ? "bg-blue-50 text-blue-600 font-bold"
                  : "text-slate-600 hover:text-blue-600 hover:bg-slate-50"
              }`}
            >
              <Users className="h-4 w-4 text-slate-400" />
              Guidance Requests
            </Link>
          )}

          <Link
            href="/assessments"
            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl transition-all ${
              isActive("/assessments")
                ? "bg-blue-50 text-blue-600 font-bold"
                : "text-slate-600 hover:text-blue-600 hover:bg-slate-50"
            }`}
          >
            <BookOpen className="h-4 w-4 text-slate-400" />
            Skill Assessments
          </Link>

          {user?.role === "ADMIN" && (
            <Link
              href="/admin"
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl transition-all ${
                pathname.startsWith("/admin")
                  ? "bg-purple-50 text-purple-700 font-bold"
                  : "text-slate-600 hover:text-purple-600 hover:bg-purple-50"
              }`}
            >
              <Shield className="h-4 w-4 text-purple-600" />
              Admin
            </Link>
          )}
        </nav>

        {/* Right CTA / User Controls (Desktop) */}
        <div className="hidden md:flex items-center gap-3">
          {!loading && (
            <>
              {user ? (
                <div className="flex items-center gap-2">
                  <Link
                    href="/settings"
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors"
                  >
                    <div className="h-6 w-6 rounded-lg bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span>{user.name.split(" ")[0]}</span>
                    <Settings className="h-3.5 w-3.5 text-slate-400" />
                  </Link>

                  <button
                    onClick={handleLogout}
                    title="Sign Out"
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    href="/login"
                    className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-blue-600 transition-colors"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/register"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm shadow-blue-600/20 transition-all"
                  >
                    Get Started
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 bg-white px-4 pt-2 pb-6 space-y-3 animate-in slide-in-from-top-2 duration-200">
          <nav className="flex flex-col space-y-1">
            {user && (
              <Link
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold ${
                  isActive("/dashboard") ? "bg-blue-50 text-blue-600 font-bold" : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <LayoutDashboard className="h-4 w-4 text-slate-400" />
                Dashboard
              </Link>
            )}

            <Link
              href="/discover"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold ${
                isActive("/discover") ? "bg-blue-50 text-blue-600 font-bold" : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Search className="h-4 w-4 text-slate-400" />
              Discover Peers
            </Link>

            {user && (
              <Link
                href="/requests"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold ${
                  isActive("/requests") ? "bg-blue-50 text-blue-600 font-bold" : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Users className="h-4 w-4 text-slate-400" />
                Guidance Requests
              </Link>
            )}

            <Link
              href="/assessments"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold ${
                isActive("/assessments") ? "bg-blue-50 text-blue-600 font-bold" : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              <BookOpen className="h-4 w-4 text-slate-400" />
              Skill Assessments
            </Link>

            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold ${
                  pathname.startsWith("/admin") ? "bg-purple-50 text-purple-700 font-bold" : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Shield className="h-4 w-4 text-purple-600" />
                Admin Panel
              </Link>
            )}

            {user && (
              <Link
                href="/settings"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold ${
                  isActive("/settings") ? "bg-blue-50 text-blue-600 font-bold" : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Settings className="h-4 w-4 text-slate-400" />
                Profile Settings
              </Link>
            )}
          </nav>

          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            {user ? (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full py-2.5 px-4 bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-600 font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Sign Out ({user.name})
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 text-center text-xs font-semibold text-slate-700 bg-slate-100 rounded-xl"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 text-center text-xs font-semibold text-white bg-blue-600 rounded-xl"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
