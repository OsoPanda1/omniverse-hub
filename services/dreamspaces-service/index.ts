// /services/dreamspaces-service/index.ts
import http, { type IncomingMessage, type ServerResponse } from "node:http";
import { parse } from "node:url";
import {
  XR_EFFECTS_REGISTRY,
  getXrEffectById,
  canTriggerEffect,
  createXrEffectTriggerEvent,
  type XrEffectTriggerContext,
} from "../../libraries/lib-xr-effects";
import type { EventBusEmitter } from "../../platform/event-bus/local-adapter";

export interface Dreamspace {
  id: string;
  name: string;
  ownerId: string;
  visibility: "public" | "private" | "unlisted";
  state: "idle" | "live" | "ritual";
  createdAt: string;
  updatedAt: string;
}

export interface DreamspacesServiceConfig {
  port: number;
  host?: string;
  logger?: Pick<Console, "log" | "error" | "warn">;
  emitEvent?: EventBusEmitter;
}

const DREAMSPACES_MEMORY_STORE = new Map<string, Dreamspace>();

function json(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}

function notFound(res: ServerResponse) {
  json(res, 404, { error: "not_found" });
}

function methodNotAllowed(res: ServerResponse) {
  json(res, 405, { error: "method_not_allowed" });
}

async function handleListDreamspaces(res: ServerResponse) {
  const items = Array.from(DREAMSPACES_MEMORY_STORE.values());
  json(res, 200, { items });
}

async function handleCreateDreamspace(
  req: IncomingMessage,
  res: ServerResponse,
) {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(chunk as Buffer);
  }
  const raw = Buffer.concat(chunks).toString("utf-8");
  let parsed: Partial<Dreamspace & { userId?: string }> = {};
  try {
    parsed = JSON.parse(raw);
  } catch {
    return json(res, 400, { error: "invalid_json" });
  }

  if (!parsed.name || !parsed.userId) {
    return json(res, 422, { error: "name_and_userId_required" });
  }

  const id = `ds_${Date.now().toString(36)}`;
  const now = new Date().toISOString();
  const entity: Dreamspace = {
    id,
    name: parsed.name,
    ownerId: parsed.userId,
    visibility: parsed.visibility ?? "unlisted",
    state: "idle",
    createdAt: now,
    updatedAt: now,
  };

  DREAMSPACES_MEMORY_STORE.set(id, entity);
  json(res, 201, entity);
}

async function handleTriggerXrEffect(
  req: IncomingMessage,
  res: ServerResponse,
  config: DreamspacesServiceConfig,
) {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(chunk as Buffer);
  }
  const raw = Buffer.concat(chunks).toString("utf-8");
  let payload: {
    effectId: string;
    ctx: XrEffectTriggerContext;
  };
  try {
    payload = JSON.parse(raw);
  } catch {
    return json(res, 400, { error: "invalid_json" });
  }

  const effect = getXrEffectById(payload.effectId);
  if (!effect) {
    return json(res, 404, { error: "effect_not_found" });
  }

  if (!canTriggerEffect(effect, payload.ctx)) {
    return json(res, 403, { error: "forbidden_effect_tier" });
  }

  const ds = DREAMSPACES_MEMORY_STORE.get(payload.ctx.dreamspaceId);
  if (!ds) {
    return json(res, 404, { error: "dreamspace_not_found" });
  }

  const event = createXrEffectTriggerEvent(effect, payload.ctx);

  if (config.emitEvent) {
    await config.emitEvent("xr.events", event);
  }

  json(res, 202, { accepted: true, event });
}

function router(
  req: IncomingMessage,
  res: ServerResponse,
  config: DreamspacesServiceConfig,
) {
  const url = parse(req.url ?? "", true);
  const { pathname } = url;

  if (pathname === "/health") {
    return json(res, 200, { status: "ok", service: "dreamspaces-service" });
  }

  if (pathname === "/dreamspaces" && req.method === "GET") {
    return void handleListDreamspaces(res);
  }

  if (pathname === "/dreamspaces" && req.method === "POST") {
    return void handleCreateDreamspace(req, res);
  }

  if (pathname === "/dreamspaces/xr/trigger" && req.method === "POST") {
    return void handleTriggerXrEffect(req, res, config);
  }

  if (req.method && !["GET", "POST"].includes(req.method)) {
    return methodNotAllowed(res);
  }

  return notFound(res);
}

export function createDreamspacesServer(config: DreamspacesServiceConfig) {
  const logger = config.logger ?? console;
  const server = http.createServer((req, res) => router(req, res, config));

  return {
    server,
    start: () =>
      new Promise<void>((resolve) => {
        const host = config.host ?? "0.0.0.0";
        server.listen(config.port, host, () => {
          logger.log(
            `[dreamspaces-service] listening on http://${host}:${config.port}`,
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
  const instance = createDreamspacesServer({
    port: Number(process.env.PORT ?? 4101),
  });
  instance
    .start()
    .catch((err) => {
      console.error("[dreamspaces-service] fatal", err);
      process.exit(1);
    });
}
