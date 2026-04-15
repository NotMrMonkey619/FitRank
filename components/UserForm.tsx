"use client";

import { useState } from "react";
import { Gender, MetricKey, METRICS } from "@/lib/benchmarks";
import { timeToSeconds, kgToLbs } from "@/lib/utils";

export interface FormValues {
  age: number;
  gender: Gender;
  unit: "imperial" | "metric";
  bodyweightLbs: number;
  entries: Partial<Record<MetricKey, number>>; // strength=lbs, running=seconds, bodyweight=reps
  ratios: Partial<Record<MetricKey, number>>;  // strength only: lift/bodyweight
}

interface Props {
  onSubmit: (values: FormValues) => void;
}

export default function UserForm({ onSubmit }: Props) {
  const [age, setAge] = useState("");
  const [gender, setGender] = useState<Gender>("male");
  const [unit, setUnit] = useState<"imperial" | "metric">("imperial");
  const [bodyweight, setBodyweight] = useState("");
  const [inputs, setInputs] = useState<Partial<Record<MetricKey, string>>>({});
  const [errors, setErrors] = useState<string[]>([]);

  const strengthMetrics  = METRICS.filter((m) => m.category === "strength");
  const runningMetrics   = METRICS.filter((m) => m.category === "running");
  const bodyweightMetrics = METRICS.filter((m) => m.category === "bodyweight");

  function setInput(key: MetricKey, val: string) {
    setInputs((prev) => ({ ...prev, [key]: val }));
  }

  function validate(): FormValues | null {
    const errs: string[] = [];
    const ageNum = parseInt(age);
    if (isNaN(ageNum) || ageNum < 18 || ageNum > 100) {
      errs.push("Please enter a valid age (18–100).");
    }

    const bwRaw = parseFloat(bodyweight);
    if (isNaN(bwRaw) || bwRaw <= 0) {
      errs.push(`Please enter your bodyweight (${unit === "imperial" ? "lbs" : "kg"}).`);
    }
    const bodyweightLbs = unit === "metric" ? kgToLbs(bwRaw) : bwRaw;

    const entries: Partial<Record<MetricKey, number>> = {};
    const ratios: Partial<Record<MetricKey, number>> = {};
    let hasAny = false;

    for (const metric of METRICS) {
      const raw = inputs[metric.key];
      if (!raw || raw.trim() === "") continue;
      hasAny = true;

      if (metric.category === "running") {
        if (!/^\d+:\d{2}(:\d{2})?$/.test(raw.trim())) {
          errs.push(`${metric.label}: use format mm:ss or h:mm:ss`);
          continue;
        }
        entries[metric.key] = timeToSeconds(raw.trim());
      } else if (metric.category === "strength") {
        const num = parseFloat(raw);
        if (isNaN(num) || num <= 0) {
          errs.push(`${metric.label}: must be a positive number`);
          continue;
        }
        const lbs = unit === "metric" ? kgToLbs(num) : num;
        entries[metric.key] = lbs;
        if (!isNaN(bodyweightLbs) && bodyweightLbs > 0) {
          ratios[metric.key] = lbs / bodyweightLbs;
        }
      } else {
        // bodyweight exercises
        const num = parseFloat(raw);
        if (isNaN(num) || num < 0) {
          errs.push(`${metric.label}: must be a non-negative number`);
          continue;
        }
        entries[metric.key] = num;
      }
    }

    if (!hasAny) errs.push("Enter at least one fitness metric.");

    if (errs.length > 0) {
      setErrors(errs);
      return null;
    }

    setErrors([]);
    return { age: ageNum, gender, unit, bodyweightLbs, entries, ratios };
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const values = validate();
    if (values) onSubmit(values);
  }

  const inputClass =
    "w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-white/30 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* About You */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-5">
        <h2 className="text-lg font-semibold text-white">About You</h2>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-white/60 mb-1">Age</label>
            <input
              type="number" min={18} max={100} placeholder="e.g. 28"
              value={age} onChange={(e) => setAge(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm text-white/60 mb-1">Gender</label>
            <select value={gender} onChange={(e) => setGender(e.target.value as Gender)} className={inputClass}>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm text-white/60 mb-2">Units</label>
          <div className="flex gap-3">
            {(["imperial", "metric"] as const).map((u) => (
              <button key={u} type="button" onClick={() => setUnit(u)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  unit === u ? "bg-indigo-600 text-white" : "bg-white/5 text-white/60 hover:bg-white/10"
                }`}>
                {u === "imperial" ? "Imperial (lbs)" : "Metric (kg)"}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm text-white/60 mb-1">
            Bodyweight <span className="text-white/40">({unit === "imperial" ? "lbs" : "kg"}) — required for strength rankings</span>
          </label>
          <input
            type="number" min={50} max={500} step="0.1"
            placeholder={unit === "imperial" ? "e.g. 185" : "e.g. 84"}
            value={bodyweight} onChange={(e) => setBodyweight(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      {/* Strength */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Strength PRs <span className="text-white/40 text-sm font-normal">({unit === "imperial" ? "lbs" : "kg"}, 1-rep max)</span>
          </h2>
          <p className="text-xs text-white/40 mt-1">Ranked relative to your bodyweight for fairness</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {strengthMetrics.map((m) => (
            <div key={m.key}>
              <label className="block text-sm text-white/60 mb-1">{m.label}</label>
              <input type="number" min={0} step="1"
                placeholder={unit === "imperial" ? "e.g. 225" : "e.g. 100"}
                value={inputs[m.key] ?? ""}
                onChange={(e) => setInput(m.key, e.target.value)}
                className={inputClass}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Running */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-semibold text-white">
          Running PRs <span className="text-white/40 text-sm font-normal">(mm:ss or h:mm:ss)</span>
        </h2>
        <div className="grid grid-cols-2 gap-4">
          {runningMetrics.map((m) => (
            <div key={m.key}>
              <label className="block text-sm text-white/60 mb-1">{m.label}</label>
              <input type="text"
                placeholder={
                  m.key === "mile" ? "7:30" : m.key === "fiveK" ? "25:00"
                  : m.key === "tenK" ? "52:00" : m.key === "halfMarathon" ? "1:55:00" : "4:00:00"
                }
                value={inputs[m.key] ?? ""}
                onChange={(e) => setInput(m.key, e.target.value)}
                className={inputClass}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Bodyweight exercises */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-semibold text-white">
          Bodyweight <span className="text-white/40 text-sm font-normal">(max reps)</span>
        </h2>
        <div className="grid grid-cols-2 gap-4">
          {bodyweightMetrics.map((m) => (
            <div key={m.key}>
              <label className="block text-sm text-white/60 mb-1">{m.label}</label>
              <input type="number" min={0}
                placeholder="e.g. 15"
                value={inputs[m.key] ?? ""}
                onChange={(e) => setInput(m.key, e.target.value)}
                className={inputClass}
              />
            </div>
          ))}
        </div>
      </div>

      {errors.length > 0 && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 space-y-1">
          {errors.map((e, i) => (
            <p key={i} className="text-sm text-red-400">{e}</p>
          ))}
        </div>
      )}

      <button type="submit"
        className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-base transition cursor-pointer">
        See My Rankings
      </button>
    </form>
  );
}
