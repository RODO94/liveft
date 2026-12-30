import { useEffect, useState } from "react";
import shared from "../../../ui/shared.module.css";
import SkeletonList from "../../../ui/SkeletonList/SkeletonList";
import StepLayout, { BackToAllLifts, StepHeading } from "./StepLayout";
import page from "../Log.module.css";
import styles from "./PickLift.module.css";

const NAME_WIDTHS = [96, 136, 112];

// Shown while the log screens load, after 300 ms (CORE-03, STA-02): "Which
// lift?" with its rows still to come.
export default function LogLoading() {
  // LIV-03: the status container is in the page first, then its text arrives.
  const [message, setMessage] = useState("");
  useEffect(() => setMessage("Loading your lifts"), []);

  return (
    <div className={page.page} data-theme='red' data-surface='gradient'>
      <StepLayout
        header={
          <>
            <BackToAllLifts />
            <StepHeading documentTitle='Which lift?'>Which lift?</StepHeading>
          </>
        }
      >
        <main className={styles.main}>
          <p role='status' className={shared.muted}>
            {message}
          </p>
          <SkeletonList nameWidths={NAME_WIDTHS} rowHeight='5rem' hasWeight={false} />
        </main>
      </StepLayout>
    </div>
  );
}
