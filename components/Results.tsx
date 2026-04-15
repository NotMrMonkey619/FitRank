"use client";

import { useState } from "react";
import {
  METRICS,
  getAgeGroup,
  getPercentile,
  getPercentileColor,
  getPercentileLabel,
} from "@/lib/benchmarks";
import { FormValues } from "./UserForm";
import ResultCard from "./ResultCard";
import { ordinalSuffix } from "@/lib/utils";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

interface Props {
  values: FormValues;
  onReset: () => void;
}

export default function Results({ values, onReset }: Props) {
  const { age, gender, unit, entries, ratios } = values;
  const ageGroup = getAgeGroup(age);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const configured = isSupabaseConfigured();

  const results = Object.entries(entries)
    .map(([key, value]) => {
      const metric = METRICS.find((m) => m.key === key)!;
      const lookupValue = metric.usesRatio && ratios[key as keyof typeof ratios] !== undefined
        ? ratios[key as keyof typeof ratios]!
        : value!;
      const percentile = getPercentile(key as never, gender, ageGroup, lookupValue);
      return { metric, value: value!, ratio: ratios[key as keyof typeof ratios], percentile };
    })
    .sort((a, b) => b.percentile - a.percentile);

  const avgPercentile = results.length > 0
    ? Math.round(results.reduce((sum, r) => sum + r.percentile, 0) / results.length)
    : 0;

  const strengthResults   = results.filter((r) => r.metric.category === "strength");
  const runningResults    = results.filter((r) => r.metric.category === "running");
  const bodyweightResults = results.filter((r) => r.metric.category === "bodyweight");

  async function handleSave() {
    setSaving(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      window.location.href = `/auth/signup?next=/?save=1`;
      return;
    }

    // Upsert profile demographics
    await supabase.from("profiles").upsert({
      id: user.id,
      age,
      gender,
      bodyweight_lbs: values.bodyweightLbs,
      unit_pref: unit,
    });

    // Upsert each result
    const rows = results.map((r) => ({
      user_id: user.id,
      metric_key: r.metric.key,
      value_raw: r.value,
      ratio: r.ratio ?? null,
      percentile: r.percentile,
      recorded_at: new Date().toISOString(),
    }));

    const { error } = await supabase.from("fitness_results").upsert(rows, {
      onConflict: "user_id,metric_key",
    });

    setSaving(false);
    setSaveMsg(error ? "Error saving results." : "Results saved!");
  }

  const genderLabel = gender === "male" ? "men" : "women";

  return (
    <div className="space-y-8">
      {/* Overall score */}
      <div className="bg-gradient-to-br from-indigo-600/20 to-purple-600/20 border border-indigo-500/30 rounded-2xl p-6 text-center">
        <p className="text-white/60 text-sm mb-1">Overall Fitness Score</p>
        <p className={`text-6xl font-black ${getPercentileColor(avgPercentile)}`}>
          {ordinalSuffix(avgPercentile)}
        </p>
        <p className={`text-sm font-medium mt-1 ${getPercentileColor(avgPercentile)}`}>
          {getPercentileLabel(avgPercentile)}
        </p>
        <p className="text-white/40 text-xs mt-3">
          vs. {genderLabel} aged {ageGroup} · {results.length} metric{results.length !== 1 ? "s" : ""} tracked
        </p>

        {/* Save / leaderboard CTA */}
        <div className="mt-5 flex flex-col sm:flex-row gap-3 justify-center">
          {configured ? (
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition disabled:opacity-50 cursor-pointer">
              {saving ? "Saving…" : saveMsg ?? "Save & Join Leaderboard"}
            </button>
          ) : (
            <a href="/setup"
              className="px-5 py-2.5 rounded-xl bg-white/10 text-white/50 text-sm font-semibold text-center">
              Connect Supabase to save results
            </a>
          )}
          <a href="/leaderboard"
            className="px-5 py-2.5 rounded-xl border border-white/20 hover:border-white/40 text-white/70 hover:text-white text-sm font-medium transition text-center">
            View Global Leaderboard
          </a>
        </div>
      </div>

      {/* Strength */}
      {strengthResults.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-white/50 uppercase tracking-wider">Strength</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {strengthResults.map((r) => (
              <ResultCard key={r.metric.key} metric={r.metric} value={r.value}
                ratio={r.ratio} percentile={r.percentile} unit={unit} />
            ))}
          </div>
        </section>
      )}

      {/* Running */}
      {runningResults.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-white/50 uppercase tracking-wider">Running</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {runningResults.map((r) => (
              <ResultCard key={r.metric.key} metric={r.metric} value={r.value}
                percentile={r.percentile} unit={unit} />
            ))}
          </div>
        </section>
      )}

      {/* Bodyweight */}
      {bodyweightResults.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-white/50 uppercase tracking-wider">Bodyweight</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {bodyweightResults.map((r) => (
              <ResultCard key={r.metric.key} metric={r.metric} value={r.value}
                percentile={r.percentile} unit={unit} />
            ))}
          </div>
        </section>
      )}

      <button onClick={onReset}
        className="w-full py-3 rounded-xl border border-white/20 text-white/60 hover:text-white hover:border-white/40 font-medium transition cursor-pointer">
        Start Over
      </button>
    </div>
  );
}
