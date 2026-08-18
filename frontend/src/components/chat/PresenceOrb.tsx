import { cn } from "../../lib/utils";

interface PresenceOrbProps {
  size?: number;
  pulsing?: boolean;
  ring?: boolean;
  className?: string;
}

/** The signature presence orb — the assistant's heartbeat. */
export function PresenceOrb({ size = 40, pulsing, ring, className }: PresenceOrbProps) {
  return (
    <span
      aria-hidden
      className={cn("orb relative inline-flex shrink-0 rounded-full", className)}
      style={{ width: size, height: size }}
    >
      <span
        className={cn(
          "absolute -inset-2 -z-10 rounded-full blur-xl transition-opacity duration-500",
          pulsing ? "opacity-60" : "opacity-0"
        )}
        style={{
          background:
            "radial-gradient(circle at 40% 40%, rgba(139,123,255,0.7), rgba(62,230,194,0.25), transparent 70%)",
        }}
      />
      {ring && <span className="orb-ring absolute -inset-1 rounded-full" />}
      {pulsing && <span className="orb-breathe absolute -inset-1 rounded-full" />}
    </span>
  );
}