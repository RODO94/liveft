import { useMemo, useState } from "react";
import { useLiftStore } from "../../store/liftStore";
import { cx } from "../../ui/cx";
import shared from "../../ui/shared.module.css";
import AddLiftModal from "./components/AddLiftModal/AddLiftModal";
import HomeEmpty from "./components/HomeEmpty";
import HomeFailed from "./components/HomeFailed";
import HomeHeader from "./components/HomeHeader";
import styles from "./components/HomePage.module.css";
import LiftList from "./components/LiftList";
import TargetList from "./components/TargetList";
import { summariseLifts, summariseTarget } from "./summariseLifts";

export const Home = () => {
  const { usersLifts, targetsByLiftId, hasTargetsLoadFailed, hasLoadFailed } =
    useLiftStore();
  const [isLogOpen, setIsLogOpen] = useState(false);

  const summaries = useMemo(() => summariseLifts(usersLifts), [usersLifts]);
  const targets = useMemo(
    () =>
      summaries
        .filter((summary) => targetsByLiftId[summary.liftId])
        .map((summary) => summariseTarget(summary, targetsByLiftId[summary.liftId])),
    [summaries, targetsByLiftId]
  );

  return (
    <div className={styles.page} data-theme='red'>
      <div className={styles.scroller}>
        <HomeHeader />
        <main className={styles.main}>
          {hasLoadFailed ? (
            <HomeFailed />
          ) : summaries.length === 0 ? (
            <HomeEmpty />
          ) : (
            <>
              <LiftList summaries={summaries} />
              <TargetList
                targets={targets}
                hasTargetsLoadFailed={hasTargetsLoadFailed}
              />
            </>
          )}
        </main>
      </div>
      {!hasLoadFailed && (
        <div className={styles.footer}>
          <button
            type='button'
            className={cx(shared.button, shared.primaryButton)}
            onClick={() => setIsLogOpen(true)}
          >
            Log a lift
          </button>
        </div>
      )}
      <AddLiftModal
        open={isLogOpen}
        handleClose={setIsLogOpen}
        lifts={usersLifts}
      />
    </div>
  );
};
