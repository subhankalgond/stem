"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, X, Shield, LogOut, UserCheck, Gamepad2 } from "lucide-react";

interface NavUser {
  userId: string;
  email: string;
  role: "participant" | "admin";
  participantId: string | null;
}

export default function Navbar({ initialUser }: { initialUser: NavUser | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<NavUser | null>(initialUser);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/games", label: "Games" },
    { href: "/leaderboard", label: "Leaderboard" },
    { href: "/profile", label: "Profile" },
  ];

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 bg-[#0b0710]/95 backdrop-blur-md border-b-2 border-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* BLOCKTOPIA Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-md bg-[#ff2a85] border-2 border-black shadow-[3px_3px_0_#000] flex items-center justify-center group-hover:bg-[#ff7a2f] transition-colors">
            <Gamepad2 className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <span className="font-display text-2xl tracking-wider italic text-white gta-subtitle-outline">
            BLOCKTOPIA
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative py-1 text-sm font-semibold tracking-wide transition-colors ${
                  active ? "text-white" : "text-[#cbb8c7] hover:text-white"
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-1 h-[3px] bg-[#ff2a85] rounded-full" />
                )}
              </Link>
            );
          })}
          {user?.role === "admin" && (
            <Link
              href="/admin"
              className={`relative py-1 text-sm font-semibold tracking-wide flex items-center gap-1.5 ${
                pathname.startsWith("/admin")
                  ? "text-[#ffb347]"
                  : "text-[#ff7a2f] hover:text-[#ffb347]"
              }`}
            >
              <Shield className="w-4 h-4" />
              Admin
            </Link>
          )}
        </nav>

        {/* Desktop Auth / Register CTA */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <Link
                href={user.role === "admin" ? "/admin" : "/profile"}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#1a0e24] border-2 border-black text-xs font-semibold text-[#cbb8c7] hover:text-white"
              >
                <UserCheck className="w-3.5 h-3.5 text-[#ff2a85]" />
                {user.role === "admin" ? "Admin" : "My Card"}
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#1a0e24] border-2 border-[#ff2a85]/60 text-xs font-semibold text-white hover:bg-[#ff2a85] transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/auth?mode=login"
                className="px-3 py-1.5 text-sm font-semibold text-[#cbb8c7] hover:text-white transition-colors"
              >
                Login
              </Link>
              <Link
                href="/auth?mode=register"
                className="cel-btn-pink px-5 py-2 rounded-md text-sm font-bold tracking-wide"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle Menu"
          className="md:hidden p-2 rounded-md bg-[#1a0e24] border-2 border-black text-white"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#120919] border-t-2 border-black px-4 py-4 space-y-3">
          <div className="flex flex-col space-y-2">
            {navLinks.map((link) => {
              const active =
                link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`px-3 py-2 rounded-md font-semibold text-sm ${
                    active
                      ? "bg-[#ff2a85] text-white border-2 border-black"
                      : "text-[#cbb8c7] hover:bg-[#1e1029]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            {user?.role === "admin" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-md font-semibold text-sm text-[#ffb347] hover:bg-[#1e1029] flex items-center gap-2"
              >
                <Shield className="w-4 h-4" />
                Admin Dashboard
              </Link>
            )}
          </div>
          <div className="pt-2 border-t border-white/10 flex flex-col gap-2">
            {user ? (
              <button
                onClick={handleLogout}
                className="w-full cel-btn-dark py-2 rounded-md text-sm font-bold"
              >
                Logout ({user.email})
              </button>
            ) : (
              <>
                <Link
                  href="/auth?mode=login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center cel-btn-dark py-2 rounded-md text-sm font-bold"
                >
                  Login
                </Link>
                <Link
                  href="/auth?mode=register"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center cel-btn-pink py-2 rounded-md text-sm font-bold"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
