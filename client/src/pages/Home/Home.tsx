import { Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { useLiftStore } from "../../store/liftStore";
import { cx } from "../../ui/cx";
import shared from "../../ui/shared.module.css";
import HomeEmpty from "./components/HomeEmpty";
import HomeFailed from "./components/HomeFailed";
import HomeHeader from "./components/HomeHeader";
import HomeNotice from "./components/HomeNotice";
import styles from "./components/HomePage.module.css";
import LiftList from "./components/LiftList";
import TargetList from "./components/TargetList";
import { summariseLifts, summariseTarget } from "./summariseLifts";

export const Home = () => {
  const { usersLifts, targetsByLiftId, hasTargetsLoadFailed, hasLoadFailed } =
    useLiftStore();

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
      <div className={styles.scroller} data-scroll-restoration-id='all-lifts'>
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
      <HomeNotice />
      {!hasLoadFailed && (
        <div className={styles.footer}>
          <Link
            to='/log'
            className={cx(shared.button, shared.primaryButton, shared.fullWidth)}
          >
            Log a lift
          </Link>
        </div>
      )}
    </div>
  );
};
