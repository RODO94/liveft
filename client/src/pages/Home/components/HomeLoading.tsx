import { CSSProperties, useEffect, useState } from "react";
import shared from "../../../ui/shared.module.css";
import HomeHeader from "./HomeHeader";
import HomeTitle from "./HomeTitle";
import page from "./HomePage.module.css";
import styles from "./HomeLoading.module.css";

const NAME_WIDTHS = [72, 112, 136, 88];

// Loading (STA-02, STA-05, MOT-10, MOT-11): a skeleton in the shape of the
// list, with text saying what is happening. It shows only after 300 ms.
export default function HomeLoading() {
  // LIV-03: the status container is in the page first, then its text arrives,
  // so screen readers announce it.
  const [message, setMessage] = useState("");
  useEffect(() => setMessage("Loading your lifts"), []);

  return (
    <div className={page.page} data-theme='red'>
      <HomeHeader />
      <main className={page.main}>
        <section>
          <HomeTitle />
          <p role='status' className={shared.muted}>
            {message}
          </p>
          <div className={styles.skeleton} aria-hidden='true'>
            {NAME_WIDTHS.map((width, index) => (
              <div
                key={width}
                className={styles.row}
                style={{ "--delay": `${index * 120}ms` } as CSSProperties}
              >
                <div>
                  <div className={styles.name} style={{ width }} />
                  <div className={styles.detail} />
                </div>
                <div className={styles.weight} />
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
