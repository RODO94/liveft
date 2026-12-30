import styles from "./NumberField.module.css";

interface NumberFieldProps {
  id: string;
  label: string;
  value: string;
  error: string | null;
  inputStep: number;
  buttonStep: number;
  inputMode: "decimal" | "numeric";
  lessLabel: string;
  moreLabel: string;
  onChange: (value: string) => void;
  variant?: "drawer" | "page";
}

// A number input with minus and plus buttons. The value stays a string so
// that what someone typed is never changed silently (LIV-W3).
export default function NumberField({
  id,
  label,
  value,
  error,
  inputStep,
  buttonStep,
  inputMode,
  lessLabel,
  moreLabel,
  onChange,
  variant = "drawer",
}: NumberFieldProps) {
  const errorId = `${id}-error`;
  const moveBy = (amount: number) =>
    onChange(String(Math.max(0, (parseFloat(value) || 0) + amount)));

  return (
    <div data-variant={variant}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {error && (
        <p id={errorId} className={styles.error}>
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
      <div className={styles.row}>
        <input
          className={styles.input}
          id={id}
          type='number'
          inputMode={inputMode}
          min={0}
          step={inputStep}
          value={value}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => onChange(event.target.value)}
        />
        <div className={styles.steps}>
          <button className={styles.step} type='button' aria-label={lessLabel} onClick={() => moveBy(-buttonStep)}>
            −
          </button>
          <button className={styles.step} type='button' aria-label={moreLabel} onClick={() => moveBy(buttonStep)}>
            +
          </button>
        </div>
      </div>
    </div>
  );
}
