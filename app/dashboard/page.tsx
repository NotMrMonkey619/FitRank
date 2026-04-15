"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { METRICS, getPercentileColor, getPercentileLabel } from "@/lib/benchmarks";
import { ordinalSuffix, secondsToTime, formatRatio } from "@/lib/utils";
import DistributionBar from "@/components/DistributionBar";
import NotConfigured from "@/components/NotConfigured";

interface SavedResult {
  metric_key: string;
  value_raw: number;
  ratio: number | null;
  percentile: number;
}

interface Profile {
  username: string;
  display_name: string;
  age: number;
  gender: string;
  bodyweight_lbs: number;
  unit_pref: string;
}

function DashboardContent() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [results, setResults] = useState<SavedResult[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/auth/login"); return; }

      const [{ data: prof }, { data: res }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).single(),
        supabase.from("fitness_results").select("*").eq("user_id", user.id).order("percentile", { ascending: false }),
      ]);

      setProfile(prof);
      setResults(res ?? []);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-white/40">Loading…</p>
      </div>
    );
  }

  if (!profile) return null;

  const avgPercentile = results.length > 0
    ? Math.round(results.reduce((s, r) => s + r.percentile, 0) / results.length)
    : 0;

  function formatValue(metricKey: string, value: number): string {
    const def = METRICS.find((m) => m.key === metricKey);
    if (!def) return String(value);
    if (def.category === "running") return secondsToTime(value);
    if (def.category === "strength") return profile!.unit_pref === "metric"
      ? `${Math.round(value * 0.453592)} kg`
      : `${Math.round(value)} lbs`;
    return `${value} reps`;
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">{profile.display_name ?? profile.username}</h1>
          <p className="text-white/40 text-sm">@{profile.username} · {profile.gender} · age {profile.age}</p>
        </div>
        <div className="text-right">
          <p className={`text-3xl font-black ${getPercentileColor(avgPercentile)}`}>
            {ordinalSuffix(avgPercentile)}
          </p>
          <p className={`text-xs ${getPercentileColor(avgPercentile)}`}>{getPercentileLabel(avgPercentile)}</p>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center space-y-3">
          <p className="text-white/60">No results saved yet.</p>
          <a href="/" className="inline-block px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition">
            Enter your PRs
          </a>
        </div>
      ) : (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-white/50 uppercase tracking-wider">Your PRs</h2>
          {results.map((r) => {
            const def = METRICS.find((m) => m.key === r.metric_key);
            if (!def) return null;
            return (
              <div key={r.metric_key} className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-white/50">{def.label}</p>
                    <p className="text-lg font-bold text-white">{formatValue(r.metric_key, r.value_raw)}</p>
                    {r.ratio != null && <p className="text-xs text-white/40">{formatRatio(r.ratio)}</p>}
                  </div>
                  <div className="text-right">
                    <p className={`text-xl font-bold ${getPercentileColor(r.percentile)}`}>
                      {ordinalSuffix(r.percentile)}
                    </p>
                    <p className={`text-xs ${getPercentileColor(r.percentile)}`}>
                      {getPercentileLabel(r.percentile)}
                    </p>
                  </div>
                </div>
                <DistributionBar percentile={r.percentile} />
              </div>
            );
          })}
        </div>
      )}

      <div className="flex gap-3">
        <a href="/" className="flex-1 py-2.5 rounded-xl border border-white/20 hover:border-white/40 text-white/60 hover:text-white text-sm font-medium transition text-center">
          Update PRs
        </a>
        <a href="/leaderboard" className="flex-1 py-2.5 rounded-xl border border-white/20 hover:border-white/40 text-white/60 hover:text-white text-sm font-medium transition text-center">
          Leaderboard
        </a>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  if (!isSupabaseConfigured()) return <NotConfigured feature="Dashboard" />;
  return <DashboardContent />;
}
