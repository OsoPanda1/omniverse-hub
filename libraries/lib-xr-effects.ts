// /libraries/lib-xr-effects.ts

export type XrRitualPhase =
  | "idle"
  | "invocation"
  | "charging"
  | "collapse"
  | "rebirth";

export type XrEffectIntensity = "low" | "medium" | "high" | "omega";

export interface XrEffectTriggerContext {
  userId: string;
  dreamspaceId: string;
  streamId?: string;
  ritualId?: string;
  latencyMs?: number;
  walletTier?: "free" | "plus" | "premium" | "council";
}

export interface XrEffectDefinition {
  id: string;
  name: string;
  description: string;
  phase: XrRitualPhase;
  intensity: XrEffectIntensity;
  durationMs: number;
  cooldownMs: number;
  energyCost: number; // vinculado a economía MSR
  shaderPreset: string; // id que la web usa para mapear a shaders concretos
  soundPreset?: string;
  allowedTiers: Array<XrEffectTriggerContext["walletTier"]>;
}

export interface XrEffectTriggerEvent {
  type: "xr_effect_triggered";
  effectId: string;
  dreamspaceId: string;
  userId: string;
  streamId?: string;
  ritualId?: string;
  occurredAt: string; // ISO8601
  intensity: XrEffectIntensity;
  phase: XrRitualPhase;
  metadata?: Record<string, unknown>;
}

export const XR_EFFECTS_REGISTRY: XrEffectDefinition[] = [
  {
    id: "aurora.field",
    name: "Aurora Field",
    description: "Capa de energía auroral que envuelve el DreamSpace.",
    phase: "invocation",
    intensity: "medium",
    durationMs: 9000,
    cooldownMs: 15000,
    energyCost: 3,
    shaderPreset: "tamv-aurora",
    soundPreset: "fx_aurora_01",
    allowedTiers: ["free", "plus", "premium", "council"],
  },
  {
    id: "quantum.pulse",
    name: "Quantum Pulse",
    description: "Pulso cuántico radial que sincroniza avatares y portales.",
    phase: "charging",
    intensity: "high",
    durationMs: 6000,
    cooldownMs: 20000,
    energyCost: 5,
    shaderPreset: "tamv-quantum-pulse",
    soundPreset: "fx_pulse_01",
    allowedTiers: ["plus", "premium", "council"],
  },
  {
    id: "council.eclipse",
    name: "Council Eclipse",
    description: "Eclipse ceremonial reservado para el Consejo.",
    phase: "collapse",
    intensity: "omega",
    durationMs: 12000,
    cooldownMs: 60000,
    energyCost: 13,
    shaderPreset: "tamv-eclipse",
    soundPreset: "fx_eclipse_omega",
    allowedTiers: ["council"],
  },
];

export function getXrEffectById(id: string): XrEffectDefinition | undefined {
  return XR_EFFECTS_REGISTRY.find((effect) => effect.id === id);
}

export function canTriggerEffect(
  effect: XrEffectDefinition,
  ctx: XrEffectTriggerContext,
): boolean {
  return effect.allowedTiers.includes(ctx.walletTier ?? "free");
}

export function createXrEffectTriggerEvent(
  effect: XrEffectDefinition,
  ctx: XrEffectTriggerContext,
): XrEffectTriggerEvent {
  return {
    type: "xr_effect_triggered",
    effectId: effect.id,
    dreamspaceId: ctx.dreamspaceId,
    userId: ctx.userId,
    streamId: ctx.streamId,
    ritualId: ctx.ritualId,
    occurredAt: new Date().toISOString(),
    intensity: effect.intensity,
    phase: effect.phase,
    metadata: {
      latencyMs: ctx.latencyMs ?? null,
      walletTier: ctx.walletTier ?? "free",
    },
  };
}
