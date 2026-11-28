"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { UserPlus, LogIn, ShieldCheck } from "lucide-react";

function AuthFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "login" ? "login" : "register";

  const [mode, setMode] = useState<"register" | "login">(initialMode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Registration state
  const [fullName, setFullName] = useState("");
  const [usn, setUsn] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint =
        mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload =
        mode === "register"
          ? { fullName, usn, phone, email, password }
          : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        setLoading(false);
        return;
      }

      if (mode === "login" && data.user?.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/profile");
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-12 sm:py-16">
      <div className="cel-card-pink rounded-2xl overflow-hidden">
        {/* Top Sunset Header Strip */}
        <div className="relative h-28 overflow-hidden border-b-2 border-black">
          <img
            src="/images/games/coastal-strip.png"
            alt="Vice City Boulevard"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#140b1c] via-[#140b1c]/60 to-transparent" />
          <div className="absolute bottom-3 left-6">
            <h1 className="font-display italic text-3xl text-white gta-subtitle-outline">
              {mode === "register" ? "JOIN BLOCKTOPIA" : "PLAYER LOGIN"}
            </h1>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="p-6 sm:p-8">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-[#0a060e] border-2 border-black mb-6">
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`py-2 rounded-md text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                mode === "register"
                  ? "bg-[#ff2a85] text-white"
                  : "text-[#cbb8c7] hover:text-white"
              }`}
            >
              <UserPlus className="w-4 h-4" />
              Register
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`py-2 rounded-md text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                mode === "login"
                  ? "bg-[#ff2a85] text-white"
                  : "text-[#cbb8c7] hover:text-white"
              }`}
            >
              <LogIn className="w-4 h-4" />
              Login
            </button>
          </div>

          {error && (
            <div className="mb-5 p-3 rounded-lg bg-red-950/70 border-2 border-red-500 text-xs sm:text-sm text-red-200 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#cbb8c7] mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Aarav Nair"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0a060e] border-2 border-black text-sm text-white focus:outline-none focus:border-[#ff2a85]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#cbb8c7] mb-1.5">
                      USN (Unique ID)
                    </label>
                    <input
                      type="text"
                      required
                      value={usn}
                      onChange={(e) => setUsn(e.target.value.toUpperCase())}
                      placeholder="e.g. 1MS23CS042"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0a060e] border-2 border-black text-sm text-white uppercase focus:outline-none focus:border-[#ff2a85]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#cbb8c7] mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 9876543210"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0a060e] border-2 border-black text-sm text-white focus:outline-none focus:border-[#ff2a85]"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#cbb8c7] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0a060e] border-2 border-black text-sm text-white focus:outline-none focus:border-[#ff2a85]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#cbb8c7] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0a060e] border-2 border-black text-sm text-white focus:outline-none focus:border-[#ff2a85]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="cel-btn-pink w-full py-3 rounded-lg font-bold text-sm uppercase tracking-wider cursor-pointer disabled:opacity-60"
            >
              {loading
                ? "Processing..."
                : mode === "register"
                ? "Create Player Card & Enter"
                : "Sign In"}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-white/10 flex items-center gap-2 text-xs text-[#cbb8c7]">
            <ShieldCheck className="w-4 h-4 text-[#ff7a2f] shrink-0" />
            <span>
              Your unique Player ID (BLK-XXXX) is generated automatically upon
              registration.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-lg mx-auto px-4 py-16 text-center text-[#cbb8c7]">
          Loading...
        </div>
      }
    >
      <AuthFormInner />
    </Suspense>
  );
}
