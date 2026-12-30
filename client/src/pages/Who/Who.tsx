import { useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getUsers } from "../../requests/users";
import { rememberPerson } from "../../session";
import { UserBase } from "../../types/users";
import { cx } from "../../ui/cx";
import shared from "../../ui/shared.module.css";
import PageHeading from "../../ui/PageHeading/PageHeading";
import Wordmark from "../../ui/Wordmark/Wordmark";
import styles from "./Who.module.css";

type People = { status: "loading" } | { status: "failed" } | { status: "loaded"; users: UserBase[] };

// Who is lifting? The choice is remembered for this tab, then Home opens.
export default function Who() {
  const navigate = useNavigate();
  const [people, setPeople] = useState<People>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  // LIV-03: the status container is in the page first, then its text arrives.
  const [loadingMessage, setLoadingMessage] = useState("");

  useEffect(() => {
    let isCurrent = true;
    // Say so only if loading takes longer than 300 ms (STA-02).
    const showMessage = window.setTimeout(() => setLoadingMessage("Loading people"), 300);
    getUsers().then((response) => {
      if (!isCurrent) return;
      window.clearTimeout(showMessage);
      setLoadingMessage("");
      if (response.success) setPeople({ status: "loaded", users: response.data });
      else {
        console.error(response.error);
        setPeople({ status: "failed" });
      }
    });
    return () => {
      isCurrent = false;
      window.clearTimeout(showMessage);
    };
  }, [attempt]);

  const choose = (user: UserBase) => {
    rememberPerson(user);
    navigate({ to: "/home" });
  };

  return (
    <div className={styles.page} data-surface='gradient'>
      <header className={styles.header}>
        <Wordmark size='large' />
      </header>
      <main className={styles.main}>
        <PageHeading documentTitle='Who is lifting?' className={styles.title}>
          Who is lifting?
        </PageHeading>
        {/* Visible, so the empty space below reads as loading (CORE-03). */}
        <p role='status' className={cx(shared.muted, styles.loading)}>
          {people.status === "loading" ? loadingMessage : ""}
        </p>
        {people.status === "loaded" && (
          <ul className={styles.list}>
            {people.users.map((user) => (
              <li key={user.id}>
                <button
                  type='button'
                  className={styles.person}
                  onClick={() => choose(user)}
                >
                  {user.name}
                  <svg
                    aria-hidden='true'
                    width='20'
                    height='20'
                    viewBox='0 0 20 20'
                    fill='none'
                    stroke='currentColor'
                    strokeWidth='2'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                  >
                    <path d='M8 5l5 5-5 5' />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        )}
        {people.status === "failed" && (
          <section role='alert' className={styles.failed}>
            <h2 className={shared.heading}>We could not load the list</h2>
            <p className={cx(shared.muted, styles.failedText)}>
              Check your connection, then try again.
            </p>
            <button
              type='button'
              className={cx(shared.button, shared.primaryButton, styles.retry)}
              onClick={() => {
                setPeople({ status: "loading" });
                setAttempt((current) => current + 1);
              }}
            >
              Try again
            </button>
          </section>
        )}
      </main>
    </div>
  );
}
