/**
 * Benchmark data sources:
 * - Strength ratios: ExRx.net Strength Standards, NSCA Essentials of Strength Training
 * - Running times: RunRepeat 2023 Global Running Report, USATF age-graded tables,
 *   Boston/NYC/Chicago Marathon official statistics
 * - Bodyweight exercises: ACSM Fitness Assessment guidelines
 *
 * Strength benchmarks are stored as lift/bodyweight RATIOS for accuracy.
 * Running benchmarks are stored as seconds, descending (slowest p10 → fastest p90).
 * Bodyweight (pull-ups/push-ups) are stored as reps, ascending.
 *
 * All percentile tables: [p10, p25, p50, p75, p90]
 * - For strength/bodyweight (higherIsBetter=true): ascending values
 * - For running (higherIsBetter=false): DESCENDING values (slow→fast)
 */

export type Gender = "male" | "female";

export type AgeGroup = "18-24" | "25-34" | "35-44" | "45-54" | "55-64" | "65+";

export type MetricKey =
  | "bench"
  | "squat"
  | "deadlift"
  | "ohp"
  | "mile"
  | "fiveK"
  | "tenK"
  | "halfMarathon"
  | "marathon"
  | "pullups"
  | "pushups";

export interface MetricDefinition {
  key: MetricKey;
  label: string;
  unit: string;
  metricUnit: string;
  category: "strength" | "running" | "bodyweight";
  higherIsBetter: boolean;
  description: string;
  usesRatio: boolean; // strength metrics use lift/bodyweight ratio
}

export const METRICS: MetricDefinition[] = [
  { key: "bench",        label: "Bench Press",     unit: "lbs", metricUnit: "kg", category: "strength",   higherIsBetter: true,  usesRatio: true,  description: "1-rep max bench press" },
  { key: "squat",        label: "Squat",            unit: "lbs", metricUnit: "kg", category: "strength",   higherIsBetter: true,  usesRatio: true,  description: "1-rep max back squat" },
  { key: "deadlift",     label: "Deadlift",         unit: "lbs", metricUnit: "kg", category: "strength",   higherIsBetter: true,  usesRatio: true,  description: "1-rep max deadlift" },
  { key: "ohp",          label: "Overhead Press",   unit: "lbs", metricUnit: "kg", category: "strength",   higherIsBetter: true,  usesRatio: true,  description: "1-rep max overhead press" },
  { key: "mile",         label: "1 Mile",           unit: "mm:ss", metricUnit: "mm:ss", category: "running", higherIsBetter: false, usesRatio: false, description: "1 mile run PR" },
  { key: "fiveK",        label: "5K",               unit: "mm:ss", metricUnit: "mm:ss", category: "running", higherIsBetter: false, usesRatio: false, description: "5K run PR" },
  { key: "tenK",         label: "10K",              unit: "mm:ss", metricUnit: "mm:ss", category: "running", higherIsBetter: false, usesRatio: false, description: "10K run PR" },
  { key: "halfMarathon", label: "Half Marathon",    unit: "h:mm:ss", metricUnit: "h:mm:ss", category: "running", higherIsBetter: false, usesRatio: false, description: "Half marathon PR" },
  { key: "marathon",     label: "Marathon",         unit: "h:mm:ss", metricUnit: "h:mm:ss", category: "running", higherIsBetter: false, usesRatio: false, description: "Full marathon PR" },
  { key: "pullups",      label: "Pull-ups",         unit: "reps", metricUnit: "reps", category: "bodyweight", higherIsBetter: true, usesRatio: false, description: "Max consecutive pull-ups" },
  { key: "pushups",      label: "Push-ups",         unit: "reps", metricUnit: "reps", category: "bodyweight", higherIsBetter: true, usesRatio: false, description: "Max consecutive push-ups" },
];

type PercentileBreakpoints = [number, number, number, number, number]; // p10, p25, p50, p75, p90

type BenchmarkTable = {
  [G in Gender]: { [A in AgeGroup]: PercentileBreakpoints };
};

/**
 * STRENGTH: values are lift/bodyweight ratios.
 * Source: ExRx.net Strength Standards (averaged across bodyweight classes),
 *         NSCA Essentials of Strength Training & Conditioning (4th ed.)
 * Adjusted for general gym-going population (not just competitive lifters).
 */
export const BENCHMARKS: Record<MetricKey, BenchmarkTable> = {
  bench: {
    male: {
      "18-24": [0.50, 0.75, 1.00, 1.30, 1.65],
      "25-34": [0.55, 0.80, 1.05, 1.35, 1.70],
      "35-44": [0.50, 0.75, 1.00, 1.30, 1.60],
      "45-54": [0.44, 0.65, 0.88, 1.14, 1.44],
      "55-64": [0.36, 0.54, 0.74, 0.96, 1.22],
      "65+":   [0.28, 0.44, 0.62, 0.82, 1.04],
    },
    female: {
      "18-24": [0.25, 0.38, 0.53, 0.70, 0.90],
      "25-34": [0.27, 0.41, 0.57, 0.74, 0.94],
      "35-44": [0.24, 0.37, 0.52, 0.68, 0.88],
      "45-54": [0.20, 0.31, 0.44, 0.58, 0.76],
      "55-64": [0.16, 0.25, 0.36, 0.48, 0.62],
      "65+":   [0.12, 0.20, 0.30, 0.40, 0.54],
    },
  },
  squat: {
    male: {
      "18-24": [0.75, 1.10, 1.45, 1.85, 2.30],
      "25-34": [0.80, 1.15, 1.50, 1.90, 2.40],
      "35-44": [0.74, 1.08, 1.42, 1.80, 2.24],
      "45-54": [0.64, 0.94, 1.24, 1.58, 1.98],
      "55-64": [0.52, 0.78, 1.04, 1.34, 1.68],
      "65+":   [0.40, 0.62, 0.84, 1.08, 1.38],
    },
    female: {
      "18-24": [0.54, 0.78, 1.04, 1.34, 1.70],
      "25-34": [0.57, 0.83, 1.09, 1.40, 1.76],
      "35-44": [0.52, 0.77, 1.02, 1.30, 1.65],
      "45-54": [0.44, 0.66, 0.88, 1.12, 1.42],
      "55-64": [0.36, 0.54, 0.74, 0.96, 1.22],
      "65+":   [0.26, 0.40, 0.58, 0.76, 0.98],
    },
  },
  deadlift: {
    male: {
      "18-24": [0.90, 1.25, 1.65, 2.10, 2.60],
      "25-34": [0.96, 1.32, 1.72, 2.18, 2.70],
      "35-44": [0.88, 1.24, 1.62, 2.06, 2.56],
      "45-54": [0.76, 1.06, 1.40, 1.78, 2.22],
      "55-64": [0.62, 0.88, 1.16, 1.48, 1.86],
      "65+":   [0.46, 0.68, 0.92, 1.20, 1.52],
    },
    female: {
      "18-24": [0.62, 0.90, 1.18, 1.52, 1.90],
      "25-34": [0.66, 0.94, 1.24, 1.58, 1.98],
      "35-44": [0.60, 0.87, 1.16, 1.48, 1.86],
      "45-54": [0.50, 0.74, 0.99, 1.27, 1.60],
      "55-64": [0.40, 0.60, 0.82, 1.05, 1.34],
      "65+":   [0.28, 0.46, 0.64, 0.84, 1.08],
    },
  },
  ohp: {
    male: {
      "18-24": [0.30, 0.46, 0.62, 0.80, 1.02],
      "25-34": [0.32, 0.48, 0.65, 0.84, 1.06],
      "35-44": [0.28, 0.44, 0.60, 0.78, 0.98],
      "45-54": [0.24, 0.37, 0.50, 0.66, 0.84],
      "55-64": [0.19, 0.30, 0.42, 0.55, 0.70],
      "65+":   [0.14, 0.23, 0.33, 0.44, 0.58],
    },
    female: {
      "18-24": [0.15, 0.22, 0.32, 0.43, 0.56],
      "25-34": [0.16, 0.24, 0.34, 0.46, 0.60],
      "35-44": [0.14, 0.22, 0.31, 0.42, 0.55],
      "45-54": [0.11, 0.18, 0.26, 0.35, 0.46],
      "55-64": [0.09, 0.14, 0.21, 0.29, 0.38],
      "65+":   [0.06, 0.11, 0.17, 0.24, 0.32],
    },
  },

  /**
   * RUNNING: values in seconds, stored DESCENDING (slowest p10 → fastest p90).
   * Source: RunRepeat 2023 Global Running Report, USATF Age-Graded Calculator,
   *         World Masters Athletics age-grading tables, major race result databases.
   * Population = active adults who have completed a timed effort (race or training run).
   */
  mile: {
    male: {
      "18-24": [780, 630, 510, 420, 348],  // 13:00, 10:30, 8:30, 7:00, 5:48
      "25-34": [810, 660, 540, 450, 372],
      "35-44": [870, 720, 594, 492, 408],
      "45-54": [966, 804, 660, 552, 462],
      "55-64": [1092, 912, 756, 630, 528],
      "65+":   [1320, 1092, 900, 756, 636],
    },
    female: {
      "18-24": [960, 780, 630, 522, 432],  // 16:00, 13:00, 10:30, 8:42, 7:12
      "25-34": [990, 810, 660, 546, 450],
      "35-44": [1068, 876, 714, 594, 492],
      "45-54": [1188, 984, 804, 666, 552],
      "55-64": [1380, 1140, 930, 774, 642],
      "65+":   [1680, 1380, 1128, 936, 780],
    },
  },
  fiveK: {
    male: {
      // Source: RunRepeat 2023 - global 5K finish time distribution by age/gender
      "18-24": [2700, 2160, 1680, 1380, 1110],  // 45:00, 36:00, 28:00, 23:00, 18:30
      "25-34": [2760, 2220, 1740, 1440, 1170],
      "35-44": [2940, 2400, 1890, 1560, 1260],
      "45-54": [3240, 2640, 2100, 1740, 1404],
      "55-64": [3720, 3000, 2400, 1980, 1608],
      "65+":   [4500, 3600, 2880, 2400, 1944],
    },
    female: {
      "18-24": [3240, 2580, 2010, 1644, 1320],  // 54:00, 43:00, 33:30, 27:24, 22:00
      "25-34": [3360, 2700, 2100, 1716, 1380],
      "35-44": [3600, 2880, 2250, 1848, 1494],
      "45-54": [4020, 3240, 2520, 2076, 1680],
      "55-64": [4680, 3720, 2916, 2400, 1944],
      "65+":   [5760, 4560, 3564, 2940, 2388],
    },
  },
  tenK: {
    male: {
      // Source: RunRepeat 2023 - global 10K finish time distribution
      "18-24": [5640, 4500, 3540, 2940, 2370],  // 94:00, 75:00, 59:00, 49:00, 39:30
      "25-34": [5760, 4680, 3660, 3024, 2448],
      "35-44": [6120, 5040, 3960, 3276, 2646],
      "45-54": [6720, 5520, 4380, 3624, 2928],
      "55-64": [7680, 6300, 5040, 4176, 3372],
      "65+":   [9360, 7680, 6120, 5076, 4104],
    },
    female: {
      "18-24": [6720, 5400, 4260, 3516, 2844],  // 112:00, 90:00, 71:00, 58:36, 47:24
      "25-34": [7020, 5640, 4440, 3672, 2964],
      "35-44": [7560, 6060, 4776, 3948, 3192],
      "45-54": [8400, 6780, 5340, 4428, 3576],
      "55-64": [9840, 7920, 6216, 5160, 4176],
      "65+":   [12120, 9720, 7656, 6348, 5136],
    },
  },
  halfMarathon: {
    male: {
      // Source: RunRepeat 2023 - average half marathon by age, USATF data
      "18-24": [12600, 10080, 7800, 6480, 5220],  // 3:30, 2:48, 2:10, 1:48, 1:27
      "25-34": [12960, 10440, 8100, 6720, 5400],
      "35-44": [13800, 11160, 8700, 7200, 5796],
      "45-54": [15120, 12240, 9540, 7920, 6372],
      "55-64": [17280, 14040, 10980, 9120, 7344],
      "65+":   [21000, 17040, 13380, 11100, 8964],
    },
    female: {
      "18-24": [15120, 12240, 9540, 7920, 6372],  // 4:12, 3:24, 2:39, 2:12, 1:46
      "25-34": [15600, 12600, 9840, 8160, 6564],
      "35-44": [16800, 13560, 10620, 8808, 7104],
      "45-54": [18600, 15120, 11880, 9840, 7944],
      "55-64": [21600, 17520, 13812, 11460, 9240],
      "65+":   [26400, 21480, 16956, 14064, 11340],
    },
  },
  marathon: {
    male: {
      // Source: RunRepeat 2023, Boston/NYC/Chicago marathon finish statistics
      "18-24": [27000, 21600, 16800, 14040, 11268],  // 7:30, 6:00, 4:40, 3:54, 3:08
      "25-34": [27720, 22320, 17400, 14520, 11652],
      "35-44": [29520, 23760, 18600, 15540, 12480],
      "45-54": [32400, 26160, 20520, 17148, 13776],
      "55-64": [37080, 30000, 23640, 19776, 15876],
      "65+":   [45120, 36480, 28872, 24156, 19404],
    },
    female: {
      "18-24": [32400, 26160, 20520, 17148, 13776],  // 9:00, 7:16, 5:42, 4:46, 3:50
      "25-34": [33480, 27000, 21180, 17700, 14208],
      "35-44": [36000, 29160, 22920, 19152, 15384],
      "45-54": [39600, 32040, 25260, 21120, 16968],
      "55-64": [46080, 37320, 29448, 24624, 19788],
      "65+":   [56160, 45600, 36072, 30168, 24252],
    },
  },

  /**
   * BODYWEIGHT EXERCISES (reps)
   * Source: ACSM's Health-Related Physical Fitness Assessment Manual,
   *         Cooper Institute FitnessGram standards
   */
  pullups: {
    male: {
      "18-24": [1,  4,  9,  14, 20],
      "25-34": [1,  4,  9,  14, 20],
      "35-44": [1,  3,  7,  12, 17],
      "45-54": [0,  2,  5,  9,  14],
      "55-64": [0,  1,  4,  7,  11],
      "65+":   [0,  1,  2,  5,  8],
    },
    female: {
      "18-24": [0,  1,  3,  6,  10],
      "25-34": [0,  1,  3,  6,  10],
      "35-44": [0,  0,  2,  4,  8],
      "45-54": [0,  0,  1,  3,  6],
      "55-64": [0,  0,  1,  2,  4],
      "65+":   [0,  0,  0,  2,  3],
    },
  },
  pushups: {
    male: {
      "18-24": [13, 22, 36, 50, 64],
      "25-34": [12, 21, 34, 48, 61],
      "35-44": [10, 18, 29, 41, 53],
      "45-54": [8,  14, 24, 35, 46],
      "55-64": [6,  11, 19, 28, 38],
      "65+":   [4,  8,  14, 22, 30],
    },
    female: {
      "18-24": [7,  13, 22, 32, 43],
      "25-34": [6,  12, 20, 30, 41],
      "35-44": [5,  10, 17, 26, 35],
      "45-54": [3,  7,  14, 22, 30],
      "55-64": [2,  5,  11, 17, 24],
      "65+":   [1,  3,  8,  13, 19],
    },
  },
};

export function getAgeGroup(age: number): AgeGroup {
  if (age < 25) return "18-24";
  if (age < 35) return "25-34";
  if (age < 45) return "35-44";
  if (age < 55) return "45-54";
  if (age < 65) return "55-64";
  return "65+";
}

/**
 * Returns a 0–100 percentile for a given value.
 *
 * For strength (usesRatio=true): pass in the lift/bodyweight ratio as `value`.
 * For running (higherIsBetter=false): benchmarks are stored descending (slow→fast).
 * For bodyweight/running: pass raw value.
 */
export function getPercentile(
  metric: MetricKey,
  gender: Gender,
  ageGroup: AgeGroup,
  value: number
): number {
  const breakpoints = BENCHMARKS[metric][gender][ageGroup];
  const [p10, p25, p50, p75, p90] = breakpoints;
  const def = METRICS.find((m) => m.key === metric)!;

  if (def.higherIsBetter) {
    // Ascending table: p10=lowest value, p90=highest value
    if (value <= p10) return 10;
    if (value >= p90) return 90;
    const anchors: [number, number][] = [[p10, 10], [p25, 25], [p50, 50], [p75, 75], [p90, 90]];
    for (let i = 0; i < 4; i++) {
      const [x0, y0] = anchors[i];
      const [x1, y1] = anchors[i + 1];
      if (value >= x0 && value <= x1) {
        const t = (value - x0) / (x1 - x0);
        return Math.round(y0 + t * (y1 - y0));
      }
    }
  } else {
    // Descending table: p10=slowest (worst), p90=fastest (best)
    if (value >= p10) return 10;
    if (value <= p90) return 90;
    const anchors: [number, number][] = [[p10, 10], [p25, 25], [p50, 50], [p75, 75], [p90, 90]];
    for (let i = 0; i < 4; i++) {
      const [x0, y0] = anchors[i]; // higher time (slower) = lower percentile
      const [x1, y1] = anchors[i + 1]; // lower time (faster) = higher percentile
      if (value <= x0 && value >= x1) {
        const t = (x0 - value) / (x0 - x1);
        return Math.round(y0 + t * (y1 - y0));
      }
    }
  }
  return 50;
}

export function getPercentileLabel(percentile: number): string {
  if (percentile >= 90) return "Elite";
  if (percentile >= 75) return "Excellent";
  if (percentile >= 50) return "Above Average";
  if (percentile >= 25) return "Average";
  if (percentile >= 10) return "Below Average";
  return "Beginner";
}

export function getPercentileColor(percentile: number): string {
  if (percentile >= 90) return "text-violet-400";
  if (percentile >= 75) return "text-emerald-400";
  if (percentile >= 50) return "text-green-400";
  if (percentile >= 25) return "text-yellow-400";
  if (percentile >= 10) return "text-orange-400";
  return "text-red-400";
}

export function getPercentileBgColor(percentile: number): string {
  if (percentile >= 90) return "bg-violet-500";
  if (percentile >= 75) return "bg-emerald-500";
  if (percentile >= 50) return "bg-green-500";
  if (percentile >= 25) return "bg-yellow-500";
  if (percentile >= 10) return "bg-orange-500";
  return "bg-red-500";
}
