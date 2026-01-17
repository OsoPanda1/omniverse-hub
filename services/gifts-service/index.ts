// /services/gifts-service/index.ts
import http, { type IncomingMessage, type ServerResponse } from "node:http";
import { parse } from "node:url";
import {
  MsrClient,
  type MsrClientConfig,
} from "../../libraries/lib-blockchain-msr";
import type { EventBusEmitter } from "../../platform/event-bus/local-adapter";

export type GiftRarity = "common" | "rare" | "epic" | "mythic";

export interface GiftDefinition {
  id: string;
  name: string;
  description: string;
  rarity: GiftRarity;
  basePriceMsr: number;
  xrEffectId?: string; // vincula con lib-xr-effects
  ritualArchetype?: "blessing" | "portal" | "summon" | "council";
}

export interface GiftSendRequest {
  giftId: string;
  fromUserId: string;
  toUserId: string;
  streamId?: string;
  dreamspaceId?: string;
  message?: string;
}

export interface GiftSendResult {
  giftId: string;
  fromUserId: string;
  toUserId: string;
  streamId?: string;
  dreamspaceId?: string;
  ritualId: string;
  anchorId: string;
  txHash: string;
  createdAt: string;
}

export interface GiftsServiceConfig {
  port: number;
  host?: string;
  logger?: Pick<Console, "log" | "error" | "warn">;
  eventBus?: EventBusEmitter;
  msr: MsrClientConfig;
}

// Catálogo base, luego lo puedes mover a DB
const GIFTS_REGISTRY: GiftDefinition[] = [
  {
    id: "gift.light.orb",
    name: "Orb of Light",
    description: "Esfera de luz que limpia el campo del DreamSpace.",
    rarity: "common",
    basePriceMsr: 1,
    xrEffectId: "aurora.field",
    ritualArchetype: "blessing",
  },
  {
    id: "gift.quantum.key",
    name: "Quantum Key",
    description: "Abre portales temporales entre DreamSpaces.",
    rarity: "epic",
    basePriceMsr: 7,
    xrEffectId: "quantum.pulse",
    ritualArchetype: "portal",
  },
  {
    id: "gift.eclipse.sigillum",
    name: "Sigillum Eclipse",
    description: "Sello ceremonial del Consejo, invoca el eclipse.",
    rarity: "mythic",
    basePriceMsr: 21,
    xrEffectId: "council.eclipse",
    ritualArchetype: "council",
  },
];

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

function getGiftById(id: string): GiftDefinition | undefined {
  return GIFTS_REGISTRY.find((g) => g.id === id);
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

async function handleListGifts(res: ServerResponse) {
  json(res, 200, { items: GIFTS_REGISTRY });
}

async function handleSendGift(
  req: IncomingMessage,
  res: ServerResponse,
  config: GiftsServiceConfig,
  msrClient: MsrClient,
) {
  const payload = await readJson<GiftSendRequest>(req);
  if (!payload) {
    return json(res, 400, { error: "invalid_json" });
  }

  const { giftId, fromUserId, toUserId, streamId, dreamspaceId, message } =
    payload;

  if (!giftId || !fromUserId || !toUserId) {
    return json(res, 422, { error: "giftId_fromUserId_toUserId_required" });
  }

  const gift = getGiftById(giftId);
  if (!gift) {
    return json(res, 404, { error: "gift_not_found" });
  }

  const logger = config.logger ?? console;

  // Aquí podrías checar balance con msrClient.getUserBalance(fromUserId)
  // y aplicar lógica de precios dinámica.
  try {
    const anchor = await msrClient.anchorEvent({
      userId: fromUserId,
      streamId,
      dreamspaceId,
      ritualId: undefined,
      eventType: "gift.sent",
      payload: {
        giftId,
        fromUserId,
        toUserId,
        streamId,
        dreamspaceId,
        message,
        rarity: gift.rarity,
        basePriceMsr: gift.basePriceMsr,
      },
    });

    const ritualId = `rit_${Date.now().toString(36)}`;
    const createdAt = new Date().toISOString();

    const result: GiftSendResult = {
      giftId,
      fromUserId,
      toUserId,
      streamId,
      dreamspaceId,
      ritualId,
      anchorId: anchor.anchorId,
      txHash: anchor.txHash,
      createdAt,
    };

    if (config.eventBus) {
      await config.eventBus("gifts.events", {
        type: "gift.sent",
        ritualId,
        giftId,
        fromUserId,
        toUserId,
        streamId,
        dreamspaceId,
        anchorId: anchor.anchorId,
        txHash: anchor.txHash,
        createdAt,
      });
    }

    logger.log("[gifts-service] gift.sent", {
      giftId,
      fromUserId,
      toUserId,
      ritualId,
      txHash: anchor.txHash,
    });

    json(res, 201, result);
  } catch (err) {
    logger.error("[gifts-service] msr_anchor_failed", err);
    json(res, 502, { error: "msr_anchor_failed" });
  }
}

function router(
  req: IncomingMessage,
  res: ServerResponse,
  config: GiftsServiceConfig,
  msrClient: MsrClient,
) {
  const url = parse(req.url ?? "", true);
  const { pathname } = url;

  if (pathname === "/health") {
    return json(res, 200, { status: "ok", service: "gifts-service" });
  }

  if (pathname === "/gifts" && req.method === "GET") {
    return void handleListGifts(res);
  }

  if (pathname === "/gifts/send" && req.method === "POST") {
    return void handleSendGift(req, res, config, msrClient);
  }

  if (req.method && !["GET", "POST"].includes(req.method)) {
    return methodNotAllowed(res);
  }

  return notFound(res);
}

export function createGiftsServer(config: GiftsServiceConfig) {
  const logger = config.logger ?? console;
  const msrClient = new MsrClient(config.msr);

  const server = http.createServer((req, res) => router(req, res, config, msrClient));

  return {
    server,
    start: () =>
      new Promise<void>((resolve) => {
        const host = config.host ?? "0.0.0.0";
        server.listen(config.port, host, () => {
          logger.log(
            `[gifts-service] listening on http://${host}:${config.port}`,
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
  const instance = createGiftsServer({
    port: Number(process.env.PORT ?? 4201),
    msr: {
      baseUrl: process.env.MSR_BASE_URL ?? "https://msr-dev.tamv.ai",
      apiKey: process.env.MSR_API_KEY,
      network: (process.env.MSR_NETWORK as "devnet" | "testnet" | "mainnet") ?? "devnet",
    },
  });

  instance
    .start()
    .catch((err) => {
      console.error("[gifts-service] fatal", err);
      process.exit(1);
    });
}
