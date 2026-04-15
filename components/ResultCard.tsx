"use client";

import { MetricDefinition, getPercentileColor, getPercentileLabel } from "@/lib/benchmarks";
import { ordinalSuffix, secondsToTime, lbsToKg, formatRatio } from "@/lib/utils";
import DistributionBar from "./DistributionBar";

interface Props {
  metric: MetricDefinition;
  value: number;   // internal: lbs, seconds, or reps
  ratio?: number;  // lift/bodyweight ratio (strength only)
  percentile: number;
  unit: "imperial" | "metric";
}

function formatValue(metric: MetricDefinition, value: number, unit: "imperial" | "metric"): string {
  if (metric.category === "running") return secondsToTime(value);
  if (metric.category === "strength") {
    if (unit === "metric") return `${lbsToKg(value)} kg`;
    return `${Math.round(value)} lbs`;
  }
  return `${value} reps`;
}

export default function ResultCard({ metric, value, ratio, percentile, unit }: Props) {
  const color = getPercentileColor(percentile);
  const label = getPercentileLabel(percentile);

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm text-white/50">{metric.label}</p>
          <p className="text-xl font-bold text-white mt-0.5">
            {formatValue(metric, value, unit)}
          </p>
          {ratio !== undefined && (
            <p className="text-xs text-white/40 mt-0.5">{formatRatio(ratio)}</p>
          )}
        </div>
        <div className="text-right shrink-0">
          <p className={`text-2xl font-bold ${color}`}>{ordinalSuffix(percentile)}</p>
          <p className={`text-xs font-medium ${color} mt-0.5`}>{label}</p>
        </div>
      </div>
      <DistributionBar percentile={percentile} />
    </div>
  );
}
