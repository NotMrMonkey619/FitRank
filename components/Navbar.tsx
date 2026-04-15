"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const configured = isSupabaseConfigured();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!configured) return;
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, [configured]);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
  }

  const navLink = (href: string, label: string) => (
    <Link href={href}
      className={`text-sm transition ${
        pathname === href ? "text-white font-medium" : "text-white/50 hover:text-white"
      }`}>
      {label}
    </Link>
  );

  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#0d0d14]/90 backdrop-blur-md">
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-black text-white text-lg tracking-tight">FitRank</Link>

        <div className="flex items-center gap-5">
          {navLink("/leaderboard", "Leaderboard")}
          {navLink("/friends", "Friends")}

          {configured ? (
            user ? (
              <div className="flex items-center gap-3">
                {navLink("/dashboard", "Dashboard")}
                <button onClick={handleSignOut}
                  className="text-sm text-white/40 hover:text-white/70 transition cursor-pointer">
                  Sign out
                </button>
              </div>
            ) : (
              <Link href="/auth/login"
                className="text-sm px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition">
                Sign in
              </Link>
            )
          ) : null}
        </div>
      </div>
    </nav>
  );
}
