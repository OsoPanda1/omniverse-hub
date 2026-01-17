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
  objectiveLatencyP95Seconds: number; // ej: 0.5
  windowMinutes: number; // ej: 60
}

export interface SloSample {
  service: string;
  federate: FederateId;
  success: boolean;
  latencySeconds: number;
  timestamp: number; // ms epoch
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
}

export class SloMonitor {
  private readonly targets: SloTarget[];
  private readonly samples: SloSample[] = [];
  private readonly logger: Pick<Console, "log" | "error" | "warn">;

  constructor(targets: SloTarget[], logger: Pick<Console, "log" | "error" | "warn"> = console) {
    this.targets = targets;
    this.logger = logger;
  }

  /**
   * Registra una muestra de SLO (por ejemplo, una request o una operación).
   */
  recordSample(sample: Omit<SloSample, "timestamp"> & { timestamp?: number }) {
    const ts = sample.timestamp ?? performance.timeOrigin + performance.now();
    this.samples.push({
      ...sample,
      timestamp: ts,
    });
  }

  /**
   * Calcula el estado de SLOs para todas las combinaciones service+federate.
   */
  evaluateAll(): SloStatus[] {
    const now = performance.timeOrigin + performance.now();
    // Limpieza básica: descartamos muestras más viejas que la ventana máxima
    const maxWindowMinutes = Math.max(...this.targets.map((t) => t.windowMinutes));
    const cutoff = now - maxWindowMinutes * 60_000;
    while (this.samples.length > 0 && this.samples[0].timestamp < cutoff) {
      this.samples.shift();
    }

    const statuses: SloStatus[] = [];

    for (const target of this.targets) {
      const targetCutoff = now - target.windowMinutes * 60_000;
      const windowSamples = this.samples.filter(
        (s) =>
          s.service === target.service &&
          s.federate === target.federate &&
          s.timestamp >= targetCutoff,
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
        });
        continue;
      }

      const successCount = windowSamples.filter((s) => s.success).length;
      const availability = successCount / windowSamples.length;

      const latencies = windowSamples.map((s) => s.latencySeconds).sort((a, b) => a - b);
      const p95 = percentile(latencies, 0.95);
      const p99 = percentile(latencies, 0.99);

      const errorBudget = 1 - target.objectiveAvailability;
      const errorRate = 1 - availability;
      const errorBudgetRemaining =
        errorBudget <= 0 ? 0 : Math.max(0, 1 - errorRate / errorBudget);

      const warning = errorBudgetRemaining <= 0.25 || p95 > target.objectiveLatencyP95Seconds;
      const critical = errorBudgetRemaining <= 0.1 || p99 > target.objectiveLatencyP95Seconds * 1.5;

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
