"use client";

import { useEffect, useState } from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { METRICS, Gender, AgeGroup, getPercentileColor } from "@/lib/benchmarks";
import { ordinalSuffix, secondsToTime } from "@/lib/utils";
import NotConfigured from "@/components/NotConfigured";

interface LeaderboardRow {
  user_id: string;
  username: string;
  display_name: string;
  age: number;
  gender: string;
  metric_key: string;
  value_raw: number;
  ratio: number | null;
  percentile: number;
}

const AGE_GROUPS: AgeGroup[] = ["18-24", "25-34", "35-44", "45-54", "55-64", "65+"];

function LeaderboardContent() {
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [metric, setMetric] = useState("bench");
  const [gender, setGender] = useState<Gender | "all">("all");
  const [ageGroup, setAgeGroup] = useState<AgeGroup | "all">("all");

  useEffect(() => {
    async function load() {
      setLoading(true);
      const supabase = createClient();
      let query = supabase
        .from("leaderboard")
        .select("*")
        .eq("metric_key", metric)
        .order("percentile", { ascending: false })
        .limit(50);

      if (gender !== "all") query = query.eq("gender", gender);
      if (ageGroup !== "all") {
        const [minAge, maxAge] = ageGroup === "65+"
          ? [65, 120]
          : ageGroup.split("-").map(Number);
        query = query.gte("age", minAge).lte("age", maxAge);
      }

      const { data } = await query;
      setRows((data as LeaderboardRow[]) ?? []);
      setLoading(false);
    }
    load();
  }, [metric, gender, ageGroup]);

  const metricDef = METRICS.find((m) => m.key === metric)!;

  function formatValue(value: number, ratio: number | null): string {
    if (metricDef.category === "running") return secondsToTime(value);
    if (metricDef.category === "strength" && ratio != null)
      return `${Math.round(value)} lbs (${ratio.toFixed(2)}×BW)`;
    if (metricDef.category === "strength") return `${Math.round(value)} lbs`;
    return `${value} reps`;
  }

  const selectClass =
    "bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 transition";

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Global Leaderboard</h1>
        <p className="text-white/40 text-sm mt-1">Top 50 performers per metric</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <select value={metric} onChange={(e) => setMetric(e.target.value)} className={selectClass}>
          {METRICS.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
        </select>
        <select value={gender} onChange={(e) => setGender(e.target.value as Gender | "all")} className={selectClass}>
          <option value="all">All genders</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>
        <select value={ageGroup} onChange={(e) => setAgeGroup(e.target.value as AgeGroup | "all")} className={selectClass}>
          <option value="all">All ages</option>
          {AGE_GROUPS.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-white/40">Loading…</div>
        ) : rows.length === 0 ? (
          <div className="p-8 text-center text-white/40">No results yet. Be the first!</div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10 text-left">
                <th className="px-4 py-3 text-xs font-semibold text-white/40 uppercase tracking-wider w-8">#</th>
                <th className="px-4 py-3 text-xs font-semibold text-white/40 uppercase tracking-wider">Athlete</th>
                <th className="px-4 py-3 text-xs font-semibold text-white/40 uppercase tracking-wider text-right">Result</th>
                <th className="px-4 py-3 text-xs font-semibold text-white/40 uppercase tracking-wider text-right">Percentile</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={row.user_id} className={`border-b border-white/5 last:border-0 ${i < 3 ? "bg-white/5" : ""}`}>
                  <td className="px-4 py-3 text-white/40 text-sm">
                    {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1}
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-white text-sm font-medium">{row.display_name ?? row.username}</p>
                    <p className="text-white/30 text-xs">@{row.username} · {row.gender} · age {row.age}</p>
                  </td>
                  <td className="px-4 py-3 text-right text-sm text-white">
                    {formatValue(row.value_raw, row.ratio)}
                  </td>
                  <td className={`px-4 py-3 text-right text-sm font-bold ${getPercentileColor(row.percentile)}`}>
                    {ordinalSuffix(row.percentile)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default function LeaderboardPage() {
  if (!isSupabaseConfigured()) return <NotConfigured feature="The leaderboard" />;
  return <LeaderboardContent />;
}
