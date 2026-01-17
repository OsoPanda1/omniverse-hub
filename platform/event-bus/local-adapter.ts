// /platform/event-bus/local-adapter.ts
import type { RealtimeHub } from "../realtime-hub";

export type EventBusEmitter = (topic: string, payload: unknown) => Promise<void>;

export function createLocalEventBusEmitter(
  hub: RealtimeHub,
): EventBusEmitter {
  return async (topic, payload) => {
    if (topic === "xr.events") {
      hub.broadcastXrEvent(
        payload as {
          dreamspaceId?: string;
        },
      );
    }
  };
}
