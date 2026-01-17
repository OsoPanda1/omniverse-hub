// /platform/observability/metrics-collector.ts
import http, { type IncomingMessage, type ServerResponse } from "node:http";
import { parse } from "node:url";
import {
  AggregationTemporality,
  PeriodicExportingMetricReader,
} from "@opentelemetry/sdk-metrics";
import {
  MeterProvider,
  type Counter,
  type Histogram,
} from "@opentelemetry/sdk-metrics";
import { OTLPMetricExporter } from "@opentelemetry/exporter-metrics-otlp-http";

export type FederateId =
  | "frontend"
  | "xr"
  | "economy"
  | "ai"
  | "identity"
  | "security"
  | "infra";

export interface MetricsCollectorConfig {
  serviceName: string;
  federate: FederateId;
  otlpEndpoint?: string; // e.g. http://otel-collector:4318/v1/metrics
  port: number; // porta del endpoint /metrics (Prometheus scrape o health)
  host?: string;
  logger?: Pick<Console, "log" | "error" | "warn">;
}

export interface RequestMetricLabels {
  route: string;
  method: string;
  statusCode: number;
}

export class MetricsCollector {
  private readonly config: MetricsCollectorConfig;
  private readonly meterProvider: MeterProvider;
  private readonly requestCounter: Counter;
  private readonly requestDuration: Histogram;
  private readonly errorCounter: Counter;
  private readonly logger: Pick<Console, "log" | "error" | "warn">;

  constructor(config: MetricsCollectorConfig) {
    this.config = config;
    this.logger = config.logger ?? console;

    const readers = [];

    if (config.otlpEndpoint) {
      const exporter = new OTLPMetricExporter({
        url: config.otlpEndpoint,
        temporalityPreference: AggregationTemporality.DELTA,
      });
      readers.push(
        new PeriodicExportingMetricReader({
          exporter,
          exportIntervalMillis: 1000,
        }),
      );
    }

    this.meterProvider = new MeterProvider({
      readers,
    });

    const meter = this.meterProvider.getMeter(config.serviceName);

    this.requestCounter = meter.createCounter("tamv_requests_total", {
      description: "Número total de peticiones HTTP procesadas",
    });

    this.requestDuration = meter.createHistogram(
      "tamv_request_duration_seconds",
      {
        description: "Duración de peticiones HTTP en segundos",
        unit: "s",
        // buckets alrededor de objetivos de p95/p99 (ej: 0.1s, 0.3s, 0.5s, 1s…)
        advice: {
          explicitBucketBoundaries: [
            0.025, 0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10,
          ],
        },
      },
    );

    this.errorCounter = meter.createCounter("tamv_errors_total", {
      description: "Errores de aplicación por servicio/federado",
    });

    this.logger.log(
      `[metrics-collector] initialized for ${config.serviceName} (${config.federate})`,
    );
  }

  recordRequest(
    labels: RequestMetricLabels,
    durationSeconds: number,
    isError: boolean,
  ) {
    const baseLabels = {
      service: this.config.serviceName,
      federate: this.config.federate,
      route: labels.route,
      method: labels.method,
      status_code: labels.statusCode,
    };

    this.requestCounter.add(1, baseLabels);
    this.requestDuration.record(durationSeconds, baseLabels);

    if (isError) {
      this.errorCounter.add(1, baseLabels);
    }
  }

  async shutdown() {
    await this.meterProvider.shutdown();
  }
}

// Servidor HTTP mínimo para health y posible integración con exporter sidecar
export function startMetricsHttpEndpoint(config: MetricsCollectorConfig) {
  const logger = config.logger ?? console;

  const server = http.createServer(
    async (_req: IncomingMessage, res: ServerResponse) => {
      // Aquí podrías exponer algo como /healthz-metrics
      res.statusCode = 200;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(
        JSON.stringify({
          status: "ok",
          service: config.serviceName,
          federate: config.federate,
        }),
      );
    },
  );

  const host = config.host ?? "0.0.0.0";
  server.listen(config.port, host, () => {
    logger.log(
      `[metrics-collector] http endpoint on http://${host}:${config.port}`,
    );
  });

  return server;
}
