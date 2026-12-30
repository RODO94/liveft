import { CSSProperties, useEffect, useState } from "react";
import { useParams } from "@tanstack/react-router";
import { useLiftStore } from "../../../store/liftStore";
import shared from "../../../ui/shared.module.css";
import LiftHeader from "./LiftHeader";
import page from "../Lifts.module.css";
import styles from "./LiftLoading.module.css";

const TILE_COUNT = 4;

// Shown while a lift loads, after 300 ms (CORE-03, STA-02). The name comes
// from the all lifts page when it is already known.
export default function LiftLoading() {
  const { liftId } = useParams({ strict: false });
  const liftName = useLiftStore(
    (state) => state.usersLifts.find((record) => record.liftId === liftId)?.liftName
  );
  // LIV-03: the status container is in the page first, then its text arrives.
  const [message, setMessage] = useState("");
  useEffect(
    () => setMessage(liftName ? `Loading your ${liftName.toLowerCase()} sets` : "Loading the lift"),
    [liftName]
  );

  return (
    <main className={page.page}>
      <div className={page.scroller}>
        <LiftHeader liftName={liftName ?? "Lift"} />
        <div className={page.sections}>
          <section>
            <p role='status' className={shared.muted}>
              {message}
            </p>
            <div className={styles.tiles} aria-hidden='true'>
              {Array.from({ length: TILE_COUNT }, (_, index) => (
                <div
                  key={index}
                  className={styles.tile}
                  style={{ "--delay": `${index * 120}ms` } as CSSProperties}
                />
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
