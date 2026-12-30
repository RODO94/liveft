import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  filterLifts,
  LiftFilter,
  readLiftFilter,
  writeLiftFilter,
} from "../../lifts/LiftFilters/filterLifts";
import LiftFilters from "../../lifts/LiftFilters/LiftFilters";
import { useLiftStore } from "../../store/liftStore";
import { cx } from "../../ui/cx";
import shared from "../../ui/shared.module.css";
import HomeEmpty from "./components/HomeEmpty";
import HomeFailed from "./components/HomeFailed";
import HomeHeader from "./components/HomeHeader";
import HomeNotice from "./components/HomeNotice";
import styles from "./components/HomePage.module.css";
import HomeTitle from "./components/HomeTitle";
import LiftList from "./components/LiftList";
import { summariseLifts } from "./summariseLifts";

export const Home = () => {
  const { ownLifts, usersLifts, targetsByLiftId, hasTargetsLoadFailed, hasLoadFailed } =
    useLiftStore();
  const search = useSearch({ from: "/home" });
  const navigate = useNavigate({ from: "/home" });
  const filter = readLiftFilter(search);

  const summaries = useMemo(
    () => summariseLifts(ownLifts, usersLifts, targetsByLiftId),
    [ownLifts, usersLifts, targetsByLiftId]
  );
  const shown = filterLifts(summaries, filter);

  // Filters apply at once (LIV-F7). Replace, so Back leaves the page rather
  // than undoing one chip at a time.
  const changeFilter = (next: LiftFilter) =>
    navigate({
      search: writeLiftFilter(next),
      replace: true,
      viewTransition: false,
      resetScroll: false,
    });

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
            <section className={styles.list}>
              <HomeTitle subtitle='Most recent first, with your heaviest set' />
              <LiftFilters
                lifts={summaries}
                filter={filter}
                onChange={changeFilter}
                action={
                  <Link
                    to='/add-lifts'
                    search={writeLiftFilter(filter)}
                    className={cx(shared.button, styles.addLink)}>
                    Add lifts
                  </Link>
                }
              />
              <LiftList summaries={shown} hasTargetsLoadFailed={hasTargetsLoadFailed} />
            </section>
          )}
        </main>
      </div>
      <HomeNotice />
      {!hasLoadFailed && (
        <div className={styles.footer}>
          <Link
            to='/log'
            search={writeLiftFilter(filter)}
            className={cx(shared.button, shared.primaryButton, shared.fullWidth)}
          >
            Log a lift
          </Link>
        </div>
      )}
    </div>
  );
};
