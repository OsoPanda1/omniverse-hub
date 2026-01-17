// /platform/realtime-hub/index.ts
import http from "node:http";
import { WebSocketServer, WebSocket } from "ws";

export interface RealtimeHubConfig {
  port: number;
  host?: string;
  logger?: Pick<Console, "log" | "error" | "warn">;
}

type ClientMeta = {
  userId?: string;
  dreamspaceId?: string;
};

export class RealtimeHub {
  private wss: WebSocketServer;
  private config: RealtimeHubConfig;
  private clients = new Map<WebSocket, ClientMeta>();

  constructor(config: RealtimeHubConfig) {
    this.config = config;
    const server = http.createServer();
    this.wss = new WebSocketServer({ server });

    const logger = this.config.logger ?? console;

    this.wss.on("connection", (socket) => {
      this.clients.set(socket, {});

      socket.on("message", (data) => {
        try {
          const msg = JSON.parse(data.toString());
          if (msg.type === "hello") {
            this.clients.set(socket, {
              userId: msg.userId,
              dreamspaceId: msg.dreamspaceId,
            });
          }
        } catch (err) {
          logger.error("[realtime-hub] invalid message", err);
        }
      });

      socket.on("close", () => {
        this.clients.delete(socket);
      });
    });

    const host = config.host ?? "0.0.0.0";
    server.listen(config.port, host, () => {
      logger.log(
        `[realtime-hub] listening on ws://${host}:${config.port}/realtime`,
      );
    });
  }

  // Llamado por el event-bus para propagar xr_effect_triggered
  broadcastXrEvent(event: unknown & { dreamspaceId?: string }) {
    const payload = JSON.stringify({ type: "xr_event", data: event });
    for (const [socket, meta] of this.clients.entries()) {
      if (
        socket.readyState === WebSocket.OPEN &&
        (!event.dreamspaceId || meta.dreamspaceId === event.dreamspaceId)
      ) {
        socket.send(payload);
      }
    }
  }
}

// Arranque directo
if (require.main === module) {
  // eslint-disable-next-line no-new
  new RealtimeHub({
    port: Number(process.env.REALTIME_PORT ?? 4301),
  });
}
