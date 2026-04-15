"use client";

import { getPercentileBgColor } from "@/lib/benchmarks";

interface Props {
  percentile: number;
}

export default function DistributionBar({ percentile }: Props) {
  const bgColor = getPercentileBgColor(percentile);

  return (
    <div className="w-full">
      <div className="relative h-3 bg-white/10 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${bgColor}`}
          style={{ width: `${percentile}%` }}
        />
        {/* Marker at the percentile */}
        <div
          className="absolute top-0 h-full w-0.5 bg-white/80"
          style={{ left: `${percentile}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-white/30 mt-1">
        <span>0th</span>
        <span>50th</span>
        <span>100th</span>
      </div>
    </div>
  );
}
