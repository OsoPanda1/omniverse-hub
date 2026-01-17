// /libraries/lib-blockchain-msr.ts

export type MsrNetwork = "devnet" | "testnet" | "mainnet";

export interface MsrClientConfig {
  baseUrl: string; // e.g. https://msr-dev.tamv.ai
  apiKey?: string;
  network: MsrNetwork;
  timeoutMs?: number;
}

export interface MsrAnchorRequest {
  streamId?: string;
  dreamspaceId?: string;
  ritualId?: string;
  userId?: string;
  eventType: string;
  payload: Record<string, unknown>;
}

export interface MsrAnchorResponse {
  anchorId: string;
  txHash: string;
  network: MsrNetwork;
  createdAt: string;
}

export interface MsrBalance {
  userId: string;
  balance: string; // decimal string
  currency: "MSR";
  updatedAt: string;
}

export class MsrClient {
  private readonly baseUrl: string;
  private readonly apiKey?: string;
  private readonly network: MsrNetwork;
  private readonly timeoutMs: number;

  constructor(config: MsrClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/+$/, "");
    this.apiKey = config.apiKey;
    this.network = config.network;
    this.timeoutMs = config.timeoutMs ?? 8000;
  }

  private buildHeaders() {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "X-MSR-Network": this.network,
    };
    if (this.apiKey) {
      headers["Authorization"] = `Bearer ${this.apiKey}`;
    }
    return headers;
  }

  private async fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const res = await fetch(`${this.baseUrl}${path}`, {
        ...init,
        headers: {
          ...(init?.headers ?? {}),
          ...this.buildHeaders(),
        },
        signal: controller.signal,
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(
          `MSR request failed (${res.status}): ${text || res.statusText}`,
        );
      }

      return (await res.json()) as T;
    } finally {
      clearTimeout(timeout);
    }
  }

  async anchorEvent(input: MsrAnchorRequest): Promise<MsrAnchorResponse> {
    return this.fetchJson<MsrAnchorResponse>("/v1/anchors", {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  async getUserBalance(userId: string): Promise<MsrBalance> {
    return this.fetchJson<MsrBalance>(`/v1/wallets/${encodeURIComponent(userId)}/balance`, {
      method: "GET",
    });
  }
}
