// /services/isabella-service/index.ts
import http, { type IncomingMessage, type ServerResponse } from "node:http";
import { parse } from "node:url";
import type { MsrClientConfig } from "../../libraries/lib-blockchain-msr";
import { MsrClient } from "../../libraries/lib-blockchain-msr";

export type PlanTier = "free" | "plus" | "premium" | "council";

interface IsabellaServiceConfig {
  port: number;
  host?: string;
  logger?: Pick<Console, "log" | "error" | "warn">;
  msr?: MsrClientConfig;
}

interface ChatMessageInput {
  role: "user" | "assistant" | "system";
  content: string;
}

interface ChatStreamRequest {
  userId: string;
  messages: ChatMessageInput[];
}

interface UsageStats {
  tokensUsed: number;
  tokensLimit: number;
  plan: PlanTier;
}

interface UserPlanInfo {
  userId: string;
  plan: PlanTier;
  tokensUsed: number;
  tokensLimit: number;
}

// En real: vendría de DB / servicio de billing
function resolveUserPlan(userId: string): UserPlanInfo {
  if (userId.startsWith("council")) {
    return {
      userId,
      plan: "council",
      tokensUsed: 0,
      tokensLimit: 2_000_000,
    };
  }
  if (userId.startsWith("premium")) {
    return {
      userId,
      plan: "premium",
      tokensUsed: 0,
      tokensLimit: 500_000,
    };
  }
  if (userId.startsWith("plus")) {
    return {
      userId,
      plan: "plus",
      tokensUsed: 0,
      tokensLimit: 150_000,
    };
  }
  return {
    userId,
    plan: "free",
    tokensUsed: 0,
    tokensLimit: 30_000,
  };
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

// Simula una respuesta IA con streaming de texto
async function handleChatStream(
  req: IncomingMessage,
  res: ServerResponse,
  config: IsabellaServiceConfig,
  msrClient?: MsrClient,
) {
  const payload = await readJson<ChatStreamRequest>(req);
  if (!payload) {
    return json(res, 400, { error: "invalid_json" });
  }

  const { userId, messages } = payload;
  if (!userId || !messages || messages.length === 0) {
    return json(res, 422, { error: "userId_and_messages_required" });
  }

  const logger = config.logger ?? console;
  const planInfo = resolveUserPlan(userId);

  res.statusCode = 200;
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");

  const writeEvent = (data: unknown) => {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  // “Sistema” de Isabella que contextualiza
  const lastUserMessage = messages.filter((m) => m.role === "user").at(-1)
    ?.content;

  const syntheticAnswer =
    `He recibido tu solicitud dentro del contexto TAMV.\n\n` +
    `• Usuario: ${userId}\n` +
    `• Plan: ${planInfo.plan.toUpperCase()}\n\n` +
    `Voy a ayudarte a modelar este flujo dentro del ecosistema cuántico-federado ` +
    `y a mapearlo a DreamSpaces, economía MSR y rituales XR. ` +
    `Tu último mensaje fue:\n\n"${lastUserMessage ?? "(vacío)"}"\n\n` +
    `A partir de aquí, puedes pedirme:\n` +
    `— Diseñar una escena DreamSpace vinculada a MSR.\n` +
    `— Definir un ritual XR + gift + anclaje MSR.\n` +
    `— Especificar políticas de identidad y Zero Trust para este caso.`;

  let index = 0;
  const chunkSize = 40;

  const interval = setInterval(() => {
    if (index >= syntheticAnswer.length) {
      const totalTokens = syntheticAnswer.length + (lastUserMessage?.length ?? 0);
      const usage: UsageStats = {
        plan: planInfo.plan,
        tokensUsed: Math.min(
          planInfo.tokensLimit,
          planInfo.tokensUsed + totalTokens,
        ),
        tokensLimit: planInfo.tokensLimit,
      };

      writeEvent({ usage });
      writeEvent("[DONE]");
      clearInterval(interval);

      // Opcional: registrar anchor de sesión IA en MSR
      if (msrClient) {
        msrClient
          .anchorEvent({
            userId,
            eventType: "ai.session",
            payload: {
              tokensUsed: usage.tokensUsed,
              plan: usage.plan,
              lastUserMessage: lastUserMessage ?? null,
            },
          })
          .catch((err) => {
            logger.error("[isabella-service] msr_anchor_failed", err);
          });
      }

      res.end();
      return;
    }

    const slice = syntheticAnswer.slice(index, index + chunkSize);
    index += chunkSize;
    writeEvent({ contentDelta: slice });
  }, 40);

  req.on("close", () => {
    clearInterval(interval);
    try {
      res.end();
    } catch {
      // ignore
    }
  });
}

function router(
  req: IncomingMessage,
  res: ServerResponse,
  config: IsabellaServiceConfig,
  msrClient?: MsrClient,
) {
  const url = parse(req.url ?? "", true);
  const { pathname } = url;

  if (pathname === "/health") {
    return json(res, 200, { status: "ok", service: "isabella-service" });
  }

  if (pathname === "/isabella/chat/stream" && req.method === "POST") {
    return void handleChatStream(req, res, config, msrClient);
  }

  return notFound(res);
}

export function createIsabellaServer(config: IsabellaServiceConfig) {
  const logger = config.logger ?? console;
  const msrClient = config.msr ? new MsrClient(config.msr) : undefined;

  const server = http.createServer((req, res) =>
    router(req, res, config, msrClient),
  );

  return {
    server,
    start: () =>
      new Promise<void>((resolve) => {
        const host = config.host ?? "0.0.0.0";
        server.listen(config.port, host, () => {
          logger.log(
            `[isabella-service] listening on http://${host}:${config.port}`,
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
  const instance = createIsabellaServer({
    port: Number(process.env.PORT ?? 4401),
    msr: process.env.MSR_BASE_URL
      ? {
          baseUrl: process.env.MSR_BASE_URL,
          apiKey: process.env.MSR_API_KEY,
          network:
            (process.env.MSR_NETWORK as "devnet" | "testnet" | "mainnet") ??
            "devnet",
        }
      : undefined,
  });

  instance
    .start()
    .catch((err) => {
      console.error("[isabella-service] fatal", err);
      process.exit(1);
    });
}
