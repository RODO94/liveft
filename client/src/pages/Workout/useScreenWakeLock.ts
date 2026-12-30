import { useEffect } from "react";

// Keeps the screen on while a workout is open, so the rest timer can be seen
// and the "rest over" screen is not missed (LIV-K3). Phones drop the lock when
// the page is hidden, so it is asked for again each time the page comes back.
// Where the browser has no wake lock, or refuses it, nothing happens.
export function useScreenWakeLock(isActive: boolean): void {
  useEffect(() => {
    if (!isActive || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let isReleased = false;

    const requestLock = async () => {
      try {
        const next = await navigator.wakeLock.request("screen");
        if (isReleased) await next.release();
        else lock = next;
      } catch {
        // Refused, for example on low battery. The workout still works.
      }
    };
    const requestWhenVisible = () => {
      if (document.visibilityState === "visible") requestLock();
    };

    requestLock();
    document.addEventListener("visibilitychange", requestWhenVisible);
    return () => {
      isReleased = true;
      document.removeEventListener("visibilitychange", requestWhenVisible);
      lock?.release().catch(() => undefined);
    };
  }, [isActive]);
}
