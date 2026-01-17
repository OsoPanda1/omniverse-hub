// /services/authz-service/index.ts
import http, { type IncomingMessage, type ServerResponse } from "node:http";
import { parse } from "node:url";
import crypto from "node:crypto";

export type DecisionEffect = "permit" | "deny";

export interface AuthzDecision {
  effect: DecisionEffect;
  reason: string;
  attributes?: Record<string, unknown>;
}

export interface AuthzServiceConfig {
  port: number;
  host?: string;
  logger?: Pick<Console, "log" | "error" | "warn">;
  idnvidaBaseUrl?: string;
  tokenSecret: string;
}

interface TokenPayload {
  sub: string;
  scope: string[];
  sessionId: string;
  idnvidaVerified?: boolean;
  exp: number;
}

// En real: JWT; aquí, token HMAC simple tipo “header.payload.signature”
function verifyToken(token: string, secret: string): TokenPayload | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [headerB64, payloadB64, signature] = parts;
  const data = `${headerB64}.${payloadB64}`;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(data)
    .digest("base64url");
  if (expected !== signature) return null;
  try {
    const payload = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8"),
    ) as TokenPayload;
    if (Date.now() / 1000 > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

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

interface AuthzCheckInput {
  resource: string;
  action: string;
  requiredScopes?: string[];
  requireIdnvida?: boolean;
}

async function checkIdnvida(
  baseUrl: string | undefined,
  userId: string,
): Promise<boolean> {
  if (!baseUrl) return false;
  try {
    const res = await fetch(
      `${baseUrl.replace(/\/+$/, "")}/idnvida/verify-status?userId=${encodeURIComponent(userId)}`,
    );
    if (!res.ok) return false;
    const data = (await res.json()) as { verified: boolean };
    return !!data.verified;
  } catch {
    return false;
  }
}

async function handleCheck(
  req: IncomingMessage,
  res: ServerResponse,
  config: AuthzServiceConfig,
) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) {
    return json(res, 401, { error: "missing_bearer_token" });
  }
  const token = auth.slice("Bearer ".length).trim();
  const payload = verifyToken(token, config.tokenSecret);
  if (!payload) {
    return json(res, 401, { error: "invalid_token" });
  }

  const body = await readJson<AuthzCheckInput>(req);
  if (!body) {
    return json(res, 400, { error: "invalid_json" });
  }

  const { resource, action, requiredScopes = [], requireIdnvida = false } =
    body;
  if (!resource || !action) {
    return json(res, 422, { error: "resource_and_action_required" });
  }

  const logger = config.logger ?? console;

  const hasScopes = requiredScopes.every((s) => payload.scope.includes(s));
  if (!hasScopes) {
    logger.warn("[authz-service] deny.scope", {
      sub: payload.sub,
      resource,
      action,
      requiredScopes,
      tokenScopes: payload.scope,
    });
    return json<AuthzDecision>(res, 200, {
      effect: "deny",
      reason: "missing_scope",
      attributes: {
        sub: payload.sub,
        resource,
        action,
      },
    });
  }

  if (requireIdnvida) {
    const verified = await checkIdnvida(config.idnvidaBaseUrl, payload.sub);
    if (!verified) {
      logger.warn("[authz-service] deny.idnvida", {
        sub: payload.sub,
        resource,
        action,
      });
      return json<AuthzDecision>(res, 200, {
        effect: "deny",
        reason: "idnvida_not_verified",
        attributes: {
          sub: payload.sub,
          resource,
          action,
        },
      });
    }
  }

  logger.log("[authz-service] permit", {
    sub: payload.sub,
    resource,
    action,
  });

  return json<AuthzDecision>(res, 200, {
    effect: "permit",
    reason: "ok",
    attributes: {
      sub: payload.sub,
      resource,
      action,
      plan: payload.scope,
    },
  });
}

function router(
  req: IncomingMessage,
  res: ServerResponse,
  config: AuthzServiceConfig,
) {
  const url = parse(req.url ?? "", true);
  const { pathname } = url;

  if (pathname === "/health") {
    return json(res, 200, { status: "ok", service: "authz-service" });
  }

  if (pathname === "/authz/check" && req.method === "POST") {
    return void handleCheck(req, res, config);
  }

  return notFound(res);
}

export function createAuthzServer(config: AuthzServiceConfig) {
  const logger = config.logger ?? console;
  const server = http.createServer((req, res) => router(req, res, config));

  return {
    server,
    start: () =>
      new Promise<void>((resolve) => {
        const host = config.host ?? "0.0.0.0";
        server.listen(config.port, host, () => {
          logger.log(
            `[authz-service] listening on http://${host}:${config.port}`,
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
  const tokenSecret =
    process.env.AUTHZ_TOKEN_SECRET ??
    "changeme-super-secret-tamv-authz-token-key";

  const instance = createAuthzServer({
    port: Number(process.env.PORT ?? 4601),
    idnvidaBaseUrl: process.env.IDNVIDA_BASE_URL ?? "http://localhost:4501",
    tokenSecret,
  });

  instance
    .start()
    .catch((err) => {
      console.error("[authz-service] fatal", err);
      process.exit(1);
    });
}
