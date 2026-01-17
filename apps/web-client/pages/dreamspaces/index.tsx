// /apps/web-client/pages/dreamspaces/index.tsx
import React, {
  useMemo,
  useState,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import {
  XR_EFFECTS_REGISTRY,
  type XrEffectDefinition,
} from "../../../../libraries/lib-xr-effects";

type DreamspacesPageProps = {
  userId: string;
  dreamspaceId: string;
  apiBaseUrl?: string;
  realtimeUrl?: string; // ws://host:4301/realtime
};

function AuroraShell({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <mesh>
      <sphereGeometry args={[4.5, 64, 64]} />
      <meshStandardMaterial
        color="#22d3ee"
        transparent
        opacity={0.35}
        emissive="#22d3ee"
        emissiveIntensity={2}
      />
    </mesh>
  );
}

function DreamspaceCore() {
  return (
    <group>
      <mesh>
        <icosahedronGeometry args={[2.2, 1]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.2} />
      </mesh>
      <pointLight position={[5, 5, 5]} intensity={1.3} color="#22d3ee" />
      <ambientLight intensity={0.35} />
    </group>
  );
}

function DreamspaceScene({ activeEffectId }: { activeEffectId?: string }) {
  const isAuroraActive = activeEffectId === "aurora.field";

  return (
    <>
      <color attach="background" args={["#020617"]} />
      <DreamspaceCore />
      <AuroraShell active={isAuroraActive} />
      <OrbitControls enablePan enableZoom enableRotate />
    </>
  );
}

function EffectButton({
  effect,
  isActive,
  isPending,
  onTrigger,
}: {
  effect: XrEffectDefinition;
  isActive: boolean;
  isPending: boolean;
  onTrigger: () => void;
}) {
  return (
    <button
      onClick={onTrigger}
      disabled={isPending}
      className={`px-3 py-2 rounded-md text-sm border transition-all ${
        isActive
          ? "border-cyan-glow/70 bg-cyan/20 text-cyan-200 shadow-[0_0_18px_rgba(34,211,238,0.8)]"
          : "border-border bg-background/40 text-foreground/80 hover:border-cyan/60 hover:bg-cosmic/80"
      } ${isPending ? "opacity-60 cursor-wait" : ""}`}
    >
      <div className="flex flex-col items-start gap-0.5">
        <span className="font-rajdhani tracking-wide uppercase">
          {effect.name}
        </span>
        <span className="text-[10px] opacity-70">
          {effect.phase} · {effect.intensity} · {effect.energyCost}e
        </span>
      </div>
    </button>
  );
}

export function DreamspacesPage(props: DreamspacesPageProps) {
  const {
    userId,
    dreamspaceId,
    apiBaseUrl = "http://localhost:4101",
    realtimeUrl = "ws://localhost:4301/realtime",
  } = props;

  const [activeEffectId, setActiveEffectId] = useState<string | undefined>();
  const [pendingEffectId, setPendingEffectId] = useState<string | undefined>();
  const wsRef = useRef<WebSocket | null>(null);

  const effects = useMemo(() => XR_EFFECTS_REGISTRY, []);

  useEffect(() => {
    const ws = new WebSocket(realtimeUrl);
    wsRef.current = ws;

    ws.addEventListener("open", () => {
      ws.send(
        JSON.stringify({
          type: "hello",
          userId,
          dreamspaceId,
        }),
      );
    });

    ws.addEventListener("message", (event) => {
      try {
        const msg = JSON.parse(event.data.toString());
        if (msg.type === "xr_event") {
          const xr = msg.data as {
            effectId?: string;
            durationMs?: number;
          };
          if (xr.effectId) {
            setActiveEffectId(xr.effectId);
            if (xr.durationMs && xr.durationMs > 0) {
              setTimeout(() => setActiveEffectId(undefined), xr.durationMs);
            }
          }
        }
      } catch {
        // ignorar errores de parseo
      }
    });

    ws.addEventListener("close", () => {
      wsRef.current = null;
    });

    return () => {
      ws.close();
    };
  }, [realtimeUrl, userId, dreamspaceId]);

  const triggerEffect = useCallback(
    async (effect: XrEffectDefinition) => {
      setPendingEffectId(effect.id);
      try {
        const res = await fetch(`${apiBaseUrl}/dreamspaces/xr/trigger`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            effectId: effect.id,
            ctx: {
              userId,
              dreamspaceId,
              walletTier: "premium",
            },
          }),
        });

        if (!res.ok) {
          console.error("Failed to trigger XR effect", await res.text());
          return;
        }

        // En caso de que el hub no esté, reflejamos localmente
        setActiveEffectId(effect.id);
        setTimeout(() => {
          setActiveEffectId(undefined);
        }, effect.durationMs);
      } finally {
        setPendingEffectId(undefined);
      }
    },
    [apiBaseUrl, userId, dreamspaceId],
  );

  return (
    <div className="min-h-screen bg-gradient-hero text-foreground">
      <header className="border-b border-border/60 backdrop-blur-sm bg-background/60">
        <div className="container flex items-center justify-between py-3">
          <div className="flex flex-col">
            <span className="font-orbitron text-xs tracking-[0.3em] uppercase text-cyan-300">
              TAMV DreamSpaces
            </span>
            <span className="font-space text-sm text-muted-foreground">
              Núcleo XR · Rituales cuánticos sincronizados
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs font-rajdhani">
            <span className="px-2 py-1 rounded-full bg-cosmic/80 border border-border/60">
              DS: {dreamspaceId}
            </span>
            <span className="px-2 py-1 rounded-full bg-cosmic/80 border border-border/60">
              UID: {userId}
            </span>
          </div>
        </div>
      </header>

      <main className="container py-4 grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(260px,0.8fr)]">
        <section className="relative aspect-video rounded-xl border border-border/70 bg-cosmic/90 overflow-hidden shadow-[0_0_40px_rgba(15,23,42,0.9)]">
          <Canvas camera={{ position: [0, 4, 9], fov: 45 }}>
            <DreamspaceScene activeEffectId={activeEffectId} />
          </Canvas>
        </section>

        <aside className="space-y-4">
          <div className="rounded-xl border border-border/70 bg-background/80 p-3 backdrop-blur">
            <h2 className="font-orbitron text-xs tracking-[0.25em] uppercase text-cyan-300 mb-2">
              Rituales XR
            </h2>
            <div className="grid grid-cols-1 gap-2">
              {effects.map((effect) => {
                const isActive = activeEffectId === effect.id;
                const isPending = pendingEffectId === effect.id;
                return (
                  <EffectButton
                    key={effect.id}
                    effect={effect}
                    isActive={isActive}
                    isPending={isPending}
                    onTrigger={() => !isPending && triggerEffect(effect)}
                  />
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-border/70 bg-background/60 p-3 text-xs font-space">
            <div className="flex items-center justify-between mb-1">
              <span className="uppercase tracking-wide text-muted-foreground">
                Estado XR
              </span>
              <span className="text-[10px] text-cyan-300">
                Núcleo vinculado a MSR
              </span>
            </div>
            <p className="text-muted-foreground/90">
              Cada ritual activa un evento{" "}
              <span className="font-mono text-[10px]">
                xr_effect_triggered
              </span>{" "}
              en el bus de eventos, listo para anclarse a economía MSR y
              métricas SLO.
            </p>
          </div>
        </aside>
      </main>
    </div>
  );
}

export default function DreamspacesPageWrapper() {
  return (
    <DreamspacesPage
      userId="demo-user"
      dreamspaceId="demo-dreamspace"
      apiBaseUrl="http://localhost:4101"
      realtimeUrl="ws://localhost:4301/realtime"
    />
  );
}
