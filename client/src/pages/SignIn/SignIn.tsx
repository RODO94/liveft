import { useNavigate } from "@tanstack/react-router";
import { FormEvent, useRef, useState } from "react";
import { rememberPasswordEntered } from "../../session";
import { cx } from "../../ui/cx";
import shared from "../../ui/shared.module.css";
import { useDocumentTitle } from "../../ui/useDocumentTitle";
import Wordmark from "../../ui/Wordmark/Wordmark";
import styles from "./SignIn.module.css";

const PASSWORD = import.meta.env.VITE_ENTRANCE;

// Sign in: one password field. Errors say what to do and keep what was typed
// (ERR-04, ERR-07).
export default function SignIn() {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [password, setPassword] = useState("");
  const [isShown, setIsShown] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useDocumentTitle("Sign in");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const nextError = !password
      ? "Enter the password"
      : password !== PASSWORD
        ? "That password is not right. Check it and try again."
        : null;
    setError(nextError);
    if (nextError) {
      inputRef.current?.focus();
      return;
    }
    rememberPasswordEntered();
    navigate({ to: "/who" });
  };

  return (
    <div className={styles.page} data-surface='gradient'>
      <header className={styles.header}>
        <h1 className={shared.visuallyHidden}>Sign in to Liveft</h1>
        <Wordmark size='large' />
      </header>
      <main className={styles.main}>
        <form onSubmit={submit} noValidate>
          <label htmlFor='password' className={styles.label}>
            Password
          </label>
          {error && (
            <p id='password-error' className={styles.error}>
              <svg
                className={styles.errorIcon}
                aria-hidden='true'
                width='20'
                height='20'
                viewBox='0 0 20 20'
                fill='none'
                stroke='currentColor'
                strokeWidth='2'
                strokeLinecap='round'
              >
                <circle cx='10' cy='10' r='8' />
                <path d='M10 6v5M10 14v0.01' />
              </svg>
              {error}
            </p>
          )}
          <div className={styles.field}>
            <input
              id='password'
              ref={inputRef}
              className={styles.input}
              type={isShown ? "text" : "password"}
              autoComplete='current-password'
              value={password}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "password-error" : undefined}
              onChange={(event) => {
                setPassword(event.target.value);
                setError(null);
              }}
            />
            <button
              type='button'
              className={styles.toggle}
              aria-label={isShown ? "Hide password" : "Show password"}
              onClick={() => setIsShown((current) => !current)}
            >
              {isShown ? "Hide" : "Show"}
            </button>
          </div>
          <button
            type='submit'
            className={cx(shared.button, shared.primaryButton, styles.submit)}
          >
            Sign in
          </button>
        </form>
      </main>
    </div>
  );
}
