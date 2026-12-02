import { useEffect, useRef, useState } from "react";
import { STAT_INFO, type StatKey } from "@/game/data";

function reducedMotion() {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/** Eases a number toward its target so a stat change reads as movement. */
export function useAnimatedNumber(target: number, duration = 700, initial?: number) {
  const [shown, setShown] = useState(initial ?? target);
  const shownRef = useRef(initial ?? target);
  const raf = useRef(0);

  useEffect(() => {
    shownRef.current = shown;
  }, [shown]);

  useEffect(() => {
    const from = shownRef.current;
    if (from === target) return;
    if (reducedMotion()) {
      setShown(target);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(from + (target - from) * eased);
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [target, duration]);

  return shown;
}

/** One stat row: the number counts to its new value, the bar slides, a badge floats up. */
export function StatBar({ statKey, value, delta: fromLastAction }: { statKey: StatKey; value: number; delta?: number | undefined }) {
  const info = STAT_INFO.find((s) => s.key === statKey)!;
  const shown = useAnimatedNumber(value, 700, fromLastAction ? value - fromLastAction : undefined);
  const [delta, setDelta] = useState<{ v: number; id: number } | null>(null);
  const prev = useRef(value);

  // Replay the change that happened while this tab was closed.
  useEffect(() => {
    if (fromLastAction) setDelta({ v: fromLastAction, id: Date.now() });
    const t = window.setTimeout(() => setDelta(null), 1500);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const d = value - prev.current;
    prev.current = value;
    if (d === 0) return;
    setDelta({ v: d, id: Date.now() });
    const t = window.setTimeout(() => setDelta(null), 1500);
    return () => window.clearTimeout(t);
  }, [value]);

  return (
    <div className="relative">
      <div className="mb-1 flex justify-between text-sm">
        <span>{info.label}</span>
        <span key={delta?.id ?? "value"} className={`tabular-nums font-semibold ${delta ? "stat-pop" : ""}`}>
          {Math.round(shown)}
        </span>
      </div>
      <div
        className="relative h-3 overflow-hidden rounded-full bg-secondary"
        role="meter"
        aria-label={info.label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="h-full rounded-full transition-[width] duration-700 ease-out" style={{ width: `${shown}%`, background: info.color }} />
        {delta && (
          <div
            key={delta.id}
            className="stat-flash absolute inset-y-0 left-0 rounded-full"
            style={{ width: `${shown}%`, background: "var(--foreground)" }}
          />
        )}
      </div>
      {delta && (
        <span
          key={delta.id}
          className="stat-fly pointer-events-none absolute -top-3 right-0 text-sm font-bold"
          style={{ color: delta.v > 0 ? info.color : "var(--destructive)" }}
        >
          {delta.v > 0 ? "+" : ""}
          {delta.v}
        </span>
      )}
    </div>
  );
}
