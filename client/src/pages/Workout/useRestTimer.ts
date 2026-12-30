import { useEffect, useRef, useState } from "react";

// A rest countdown that keeps time from its end time, not by counting ticks.
// Phones slow timers down in the background, so a counted timer runs late; this
// one is right again as soon as the page is looked at (LIV-K3).
// `onFinish` runs once when the rest is over.
export function useRestTimer(onFinish: () => void) {
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [pausedLeftMs, setPausedLeftMs] = useState<number | null>(null);
  const [totalMs, setTotalMs] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  const onFinishRef = useRef(onFinish);
  useEffect(() => {
    onFinishRef.current = onFinish;
  });

  useEffect(() => {
    if (endsAt === null) return;
    const tick = () => {
      const time = Date.now();
      setNow(time);
      if (time >= endsAt) {
        setEndsAt(null);
        onFinishRef.current();
      }
    };
    tick();
    const interval = window.setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [endsAt]);

  const leftMs =
    pausedLeftMs ?? (endsAt === null ? 0 : Math.max(0, endsAt - now));

  return {
    secondsLeft: Math.ceil(leftMs / 1000),
    // 1 when the rest has just started, 0 when it is over.
    fractionLeft: totalMs > 0 ? leftMs / totalMs : 0,
    isPaused: pausedLeftMs !== null,
    startRest: (seconds: number) => {
      const time = Date.now();
      setTotalMs(seconds * 1000);
      setPausedLeftMs(null);
      setNow(time);
      setEndsAt(time + seconds * 1000);
    },
    pauseRest: () => {
      if (endsAt === null) return;
      setPausedLeftMs(Math.max(0, endsAt - Date.now()));
      setEndsAt(null);
    },
    resumeRest: () => {
      if (pausedLeftMs === null) return;
      const time = Date.now();
      setNow(time);
      setEndsAt(time + pausedLeftMs);
      setPausedLeftMs(null);
    },
    addRest: (seconds: number) => {
      setTotalMs((total) => total + seconds * 1000);
      if (pausedLeftMs !== null) setPausedLeftMs(pausedLeftMs + seconds * 1000);
      else if (endsAt !== null) setEndsAt(endsAt + seconds * 1000);
    },
    stopRest: () => {
      setEndsAt(null);
      setPausedLeftMs(null);
    },
  };
}

export type RestTimer = ReturnType<typeof useRestTimer>;
