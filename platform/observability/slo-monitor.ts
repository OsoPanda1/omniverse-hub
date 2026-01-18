// /platform/observability/slo-monitor.ts
import { performance } from "node:perf_hooks";

export type FederateId =
  | "frontend"
  | "xr"
  | "economy"
  | "ai"
  | "identity"
  | "security"
  | "infra";

export interface SloTarget {
  service: string;
  federate: FederateId;
  sloName: string;
  objectiveAvailability: number; // ej: 0.999
  objectiveLatencyP95Seconds: number; // ej: 0.3
  windowMinutes: number; // ej: 60
}

export interface SloSample {
  service: string;
  federate: FederateId;
  success: boolean;
  latencySeconds: number;
  timestamp: number; // epoch ms
}

export interface SloStatus {
  service: string;
  federate: FederateId;
  sloName: string;
  windowMinutes: number;
  availability: number;
  p95: number;
  p99: number;
  errorBudgetRemaining: number;
  warning: boolean;
  critical: boolean;
  burnRateShort: number;
  burnRateLong: number;
}

export class SloMonitor {
  private readonly targets: SloTarget[];
  private readonly samples: SloSample[] = [];
  private readonly logger: Pick<Console, "log" | "error" | "warn">;

  constructor(targets: SloTarget[], logger: Pick<Console, "log" | "error" | "warn"> = console) {
    this.targets = targets;
    this.logger = logger;
  }

  recordSample(sample: Omit<SloSample, "timestamp"> & { timestamp?: number }) {
    const ts = sample.timestamp ?? performance.timeOrigin + performance.now();
    this.samples.push({ ...sample, timestamp: ts });
  }

  evaluateAll(
    shortWindowMinutes = 5,
    longWindowMinutes = 60,
  ): SloStatus[] {
    const now = performance.timeOrigin + performance.now();

    const maxWindowMinutes = Math.max(
      ...this.targets.map((t) => t.windowMinutes),
      longWindowMinutes,
    );
    const cutoff = now - maxWindowMinutes * 60_000;

    while (this.samples.length > 0 && this.samples[0].timestamp < cutoff) {
      this.samples.shift();
    }

    const statuses: SloStatus[] = [];

    for (const target of this.targets) {
      const windowCutoff = now - target.windowMinutes * 60_000;
      const windowSamples = this.samples.filter(
        (s) =>
          s.service === target.service &&
          s.federate === target.federate &&
          s.timestamp >= windowCutoff,
      );

      const shortCutoff = now - shortWindowMinutes * 60_000;
      const longCutoff = now - longWindowMinutes * 60_000;

      const shortSamples = this.samples.filter(
        (s) =>
          s.service === target.service &&
          s.federate === target.federate &&
          s.timestamp >= shortCutoff,
      );
      const longSamples = this.samples.filter(
        (s) =>
          s.service === target.service &&
          s.federate === target.federate &&
          s.timestamp >= longCutoff,
      );

      if (windowSamples.length === 0) {
        statuses.push({
          service: target.service,
          federate: target.federate,
          sloName: target.sloName,
          windowMinutes: target.windowMinutes,
          availability: 1,
          p95: 0,
          p99: 0,
          errorBudgetRemaining: 1,
          warning: false,
          critical: false,
          burnRateShort: 0,
          burnRateLong: 0,
        });
        continue;
      }

      const successCount = windowSamples.filter((s) => s.success).length;
      const availability = successCount / windowSamples.length;

      const latencies = windowSamples
        .map((s) => s.latencySeconds)
        .sort((a, b) => a - b);
      const p95 = percentile(latencies, 0.95);
      const p99 = percentile(latencies, 0.99);

      const errorBudget = 1 - target.objectiveAvailability;
      const errorRate = 1 - availability;
      const errorBudgetRemaining =
        errorBudget <= 0 ? 0 : Math.max(0, 1 - errorRate / errorBudget);

      const shortErrorRate =
        shortSamples.length === 0
          ? 0
          : 1 -
            shortSamples.filter((s) => s.success).length / shortSamples.length;
      const longErrorRate =
        longSamples.length === 0
          ? 0
          : 1 -
            longSamples.filter((s) => s.success).length / longSamples.length;

      const burnRateShort =
        errorBudget <= 0 ? 0 : shortErrorRate / errorBudget || 0;
      const burnRateLong =
        errorBudget <= 0 ? 0 : longErrorRate / errorBudget || 0;

      const warning =
        errorBudgetRemaining <= 0.3 ||
        p95 > target.objectiveLatencyP95Seconds ||
        burnRateShort > 2;

      const critical =
        errorBudgetRemaining <= 0.1 ||
        p99 > target.objectiveLatencyP95Seconds * 1.5 ||
        burnRateShort > 4 ||
        burnRateLong > 1;

      const status: SloStatus = {
        service: target.service,
        federate: target.federate,
        sloName: target.sloName,
        windowMinutes: target.windowMinutes,
        availability,
        p95,
        p99,
        errorBudgetRemaining,
        warning,
        critical,
        burnRateShort,
        burnRateLong,
      };

      statuses.push(status);
    }

    return statuses;
  }

  logStatuses() {
    const statuses = this.evaluateAll();
    for (const s of statuses) {
      this.logger.log("[slo-monitor]", {
        service: s.service,
        federate: s.federate,
        slo: s.sloName,
        availability: Number((s.availability * 100).toFixed(3)),
        p95: Number(s.p95.toFixed(4)),
        p99: Number(s.p99.toFixed(4)),
        errorBudgetRemaining: Number((s.errorBudgetRemaining * 100).toFixed(1)),
        burnRateShort: Number(s.burnRateShort.toFixed(2)),
        burnRateLong: Number(s.burnRateLong.toFixed(2)),
        warning: s.warning,
        critical: s.critical,
      });
    }
  }
}

function percentile(values: number[], q: number): number {
  if (values.length === 0) return 0;
  const pos = (values.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (values[base + 1] !== undefined) {
    return values[base] + rest * (values[base + 1] - values[base]);
  }
  return values[base];
}
