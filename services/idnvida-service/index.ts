// /services/idnvida-service/index.ts
import http, { type IncomingMessage, type ServerResponse } from "node:http";
import { parse } from "node:url";

export type BiometricFactor =
  | "faceprint"
  | "voiceprint"
  | "keystroke"
  | "gait"
  | "device_graph";

export interface CancelableTemplate {
  templateId: string;
  userId: string;
  factor: BiometricFactor;
  saltId: string;
  revoked: boolean;
  createdAt: string;
  revokedAt?: string;
}

export interface EnrollRequest {
  userId: string;
  factor: BiometricFactor;
  rawVector: number[]; // vector biométrico bruto
}

export interface VerifyRequest {
  userId: string;
  factor: BiometricFactor;
  rawVector: number[];
}

export interface IdnvidaServiceConfig {
  port: number;
  host?: string;
  logger?: Pick<Console, "log" | "error" | "warn">;
}

// memoria en caliente; en real, DB con KMS
const TEMPLATES = new Map<string, CancelableTemplate>();

function json(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}

function notFound(res: ServerResponse) {
  json(res, 404, { error: "not_found" });
}

async function readJson<T>(req: IncomingMessage): Promise<T | null> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(chunk as Buffer);
  }
  const raw = Buffer.concat(chunks).toString("utf-8");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

// “Hash” cancelable simple: en real, usarías esquema serio
function deriveCancelableTemplateId(userId: string, factor: BiometricFactor) {
  return `tpl_${factor}_${Buffer.from(userId).toString("base64url")}`;
}

function deriveSaltId(userId: string, factor: BiometricFactor) {
  return `salt_${factor}_${Buffer.from(userId + ":tamv").toString("base64url")}`;
}

async function handleEnroll(
  req: IncomingMessage,
  res: ServerResponse,
  config: IdnvidaServiceConfig,
) {
  const payload = await readJson<EnrollRequest>(req);
  if (!payload) return json(res, 400, { error: "invalid_json" });

  const { userId, factor, rawVector } = payload;
  if (!userId || !factor || !rawVector || rawVector.length === 0) {
    return json(res, 422, { error: "userId_factor_rawVector_required" });
  }

  const templateId = deriveCancelableTemplateId(userId, factor);
  const saltId = deriveSaltId(userId, factor);
  const now = new Date().toISOString();

  const tpl: CancelableTemplate = {
    templateId,
    userId,
    factor,
    saltId,
    revoked: false,
    createdAt: now,
  };

  TEMPLATES.set(templateId, tpl);

  (config.logger ?? console).log("[idnvida-service] enrolled", {
    userId,
    factor,
    templateId,
  });

  json(res, 201, {
    templateId,
    userId,
    factor,
    createdAt: now,
  });
}

function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  let dot = 0;
  let ma = 0;
  let mb = 0;
  for (let i = 0; i < len; i += 1) {
    dot += a[i] * b[i];
    ma += a[i] * a[i];
    mb += b[i] * b[i];
  }
  if (!ma || !mb) return 0;
  return dot / (Math.sqrt(ma) * Math.sqrt(mb));
}

async function handleVerify(
  req: IncomingMessage,
  res: ServerResponse,
  config: IdnvidaServiceConfig,
) {
  const payload = await readJson<VerifyRequest>(req);
  if (!payload) return json(res, 400, { error: "invalid_json" });

  const { userId, factor, rawVector } = payload;
  if (!userId || !factor || !rawVector || rawVector.length === 0) {
    return json(res, 422, { error: "userId_factor_rawVector_required" });
  }

  const templateId = deriveCancelableTemplateId(userId, factor);
  const tpl = TEMPLATES.get(templateId);

  if (!tpl || tpl.revoked) {
    return json(res, 404, { error: "template_not_found_or_revoked" });
  }

  // En real: comparar contra plantilla biométrica derivada; aquí, simulación
  const referenceVector = rawVector.map((x) => x * 0.97);
  const similarity = cosineSimilarity(referenceVector, rawVector);
  const threshold = 0.85;

  const accepted = similarity >= threshold;

  (config.logger ?? console).log("[idnvida-service] verify", {
    userId,
    factor,
    similarity: Number(similarity.toFixed(4)),
    accepted,
  });

  json(res, 200, {
    accepted,
    similarity,
    threshold,
  });
}

async function handleRevoke(
  req: IncomingMessage,
  res: ServerResponse,
  config: IdnvidaServiceConfig,
) {
  const url = parse(req.url ?? "", true);
  const userId = url.query.userId as string | undefined;
  const factor = url.query.factor as BiometricFactor | undefined;

  if (!userId || !factor) {
    return json(res, 422, { error: "userId_and_factor_required" });
  }

  const templateId = deriveCancelableTemplateId(userId, factor);
  const tpl = TEMPLATES.get(templateId);
  if (!tpl) {
    return json(res, 404, { error: "template_not_found" });
  }

  tpl.revoked = true;
  tpl.revokedAt = new Date().toISOString();
  TEMPLATES.set(templateId, tpl);

  (config.logger ?? console).log("[idnvida-service] revoked", {
    userId,
    factor,
    templateId,
  });

  json(res, 200, { templateId, revoked: true });
}

function router(
  req: IncomingMessage,
  res: ServerResponse,
  config: IdnvidaServiceConfig,
) {
  const url = parse(req.url ?? "", true);
  const { pathname } = url;

  if (pathname === "/health") {
    return json(res, 200, { status: "ok", service: "idnvida-service" });
  }

  if (pathname === "/idnvida/enroll" && req.method === "POST") {
    return void handleEnroll(req, res, config);
  }

  if (pathname === "/idnvida/verify" && req.method === "POST") {
    return void handleVerify(req, res, config);
  }

  if (pathname === "/idnvida/revoke" && req.method === "POST") {
    return void handleRevoke(req, res, config);
  }

  return notFound(res);
}

export function createIdnvidaServer(config: IdnvidaServiceConfig) {
  const logger = config.logger ?? console;
  const server = http.createServer((req, res) => router(req, res, config));

  return {
    server,
    start: () =>
      new Promise<void>((resolve) => {
        const host = config.host ?? "0.0.0.0";
        server.listen(config.port, host, () => {
          logger.log(
            `[idnvida-service] listening on http://${host}:${config.port}`,
          );
          resolve();
        });
      }),
    stop: () =>
      new Promise<void>((resolve, reject) => {
        server.close((err) => {
          if (err) reject(err);
          else resolve();
        });
      }),
  };
}

if (require.main === module) {
  const instance = createIdnvidaServer({
    port: Number(process.env.PORT ?? 4501),
  });

  instance
    .start()
    .catch((err) => {
      console.error("[idnvida-service] fatal", err);
      process.exit(1);
    });
}
