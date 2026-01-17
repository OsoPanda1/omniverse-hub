// /platform/observability/metrics-collector.ts
import http, { type IncomingMessage, type ServerResponse } from "node:http";
import { parse } from "node:url";
import {
  MeterProvider,
  type Counter,
  type Histogram,
} from "@opentelemetry/sdk-metrics";
import {
  PeriodicExportingMetricReader,
  AggregationTemporality,
} from "@opentelemetry/sdk-metrics";
import { OTLPMetricExporter } from "@opentelemetry/exporter-metrics-otlp-http";
import {
  PrometheusExporter,
  type PrometheusExporterOptions,
} from "@opentelemetry/exporter-prometheus";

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
  otlpEndpoint?: string; // BetterStack / OTEL collector
  prometheus?: {
    enabled: boolean;
    port?: number;
    host?: string;
    endpoint?: string; // path, default /metrics
  };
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
      const otlpExporter = new OTLPMetricExporter({
        url: config.otlpEndpoint,
        temporalityPreference: AggregationTemporality.DELTA,
      });
      readers.push(
        new PeriodicExportingMetricReader({
          exporter: otlpExporter,
          exportIntervalMillis: 5000,
        }),
      );
      this.logger.log(
        `[metrics-collector] OTLP exporter enabled -> ${config.otlpEndpoint}`,
      );
    }

    let prometheusExporter: PrometheusExporter | undefined;
    if (config.prometheus?.enabled) {
      const opts: PrometheusExporterOptions = {
        port: config.prometheus.port ?? 9464,
        host: config.prometheus.host ?? "0.0.0.0",
        endpoint: config.prometheus.endpoint ?? "/metrics",
      };
      prometheusExporter = new PrometheusExporter(opts, () => {
        this.logger.log(
          `[metrics-collector] Prometheus exporter listening on http://${opts.host}:${opts.port}${opts.endpoint}`,
        );
      });
      readers.push(prometheusExporter);
    }

    this.meterProvider = new MeterProvider({
      readers,
    });

    const meter = this.meterProvider.getMeter(config.serviceName);

    this.requestCounter = meter.createCounter("tamv_requests_total", {
      description: "Número total de peticiones procesadas por servicio",
    });

    // Buckets densos alrededor de ~300ms para p95 y más abiertos para p99.
    this.requestDuration = meter.createHistogram(
      "tamv_request_duration_seconds",
      {
        description: "Duración de peticiones en segundos",
        unit: "s",
        advice: {
          explicitBucketBoundaries: [
            0.01,
            0.025,
            0.05,
            0.075,
            0.1,
            0.15,
            0.2,
            0.25,
            0.275,
            0.3,
            0.325,
            0.35,
            0.4,
            0.5,
            0.75,
            1,
            2,
            5,
            10,
          ],
        },
      },
    );

    this.errorCounter = meter.createCounter("tamv_errors_total", {
      description: "Errores de aplicación por servicio/federado",
    });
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

// Middleware de ayuda para HTTP crudo (tipo Node http)
export function withHttpMetrics(
  collector: MetricsCollector,
  handler: (req: IncomingMessage, res: ServerResponse) => void,
): (req: IncomingMessage, res: ServerResponse) => void {
  return (req, res) => {
    const start = process.hrtime.bigint();
    const method = req.method ?? "GET";

    const endAndRecord = (statusCode: number) => {
      const end = process.hrtime.bigint();
      const diffNs = Number(end - start);
      const durationSeconds = diffNs / 1e9;

      collector.recordRequest(
        {
          route: parse(req.url ?? "", true).pathname ?? "unknown",
          method,
          statusCode,
        },
        durationSeconds,
        statusCode >= 500,
      );
    };

    const originalWriteHead = res.writeHead.bind(res);
    res.writeHead = ((statusCode: number, ...args: any[]) => {
      endAndRecord(statusCode);
      return originalWriteHead(statusCode, ...(args as [any]));
    }) as typeof res.writeHead;

    handler(req, res);
  };
}

// Endpoint simple para health (no expone métricas, eso lo hace el PrometheusExporter)
export function startMetricsHealthEndpoint(
  config: MetricsCollectorConfig & { port: number; host?: string },
) {
  const logger = config.logger ?? console;
  const server = http.createServer(
    async (_req: IncomingMessage, res: ServerResponse) => {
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
      `[metrics-collector] health endpoint on http://${host}:${config.port}`,
    );
  });

  return server;
}
