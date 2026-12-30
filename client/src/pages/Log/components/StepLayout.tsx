import { Link } from "@tanstack/react-router";
import { ReactNode, useEffect, useRef } from "react";
import { useDocumentTitle } from "../../../ui/useDocumentTitle";
import styles from "./StepLayout.module.css";

const ChevronLeft = () => (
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
    <path d='M12 4l-6 6 6 6' />
  </svg>
);

export function BackButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button type='button' className={styles.back} onClick={onClick}>
      <ChevronLeft />
      {label}
    </button>
  );
}

export function BackToAllLifts() {
  return (
    <Link to='/home' className={styles.back}>
      <ChevronLeft />
      All lifts
    </Link>
  );
}

// The step's h1. On each new step focus moves here and the document title
// changes (KEY-10).
export function StepHeading({
  children,
  documentTitle,
}: {
  children: ReactNode;
  documentTitle: string;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [documentTitle]);
  useDocumentTitle(documentTitle);
  return (
    <h1 ref={headingRef} tabIndex={-1} className={styles.title}>
      {children}
    </h1>
  );
}

interface StepLayoutProps {
  direction: "over" | "back";
  header?: ReactNode;
  footer?: ReactNode;
  hasFooterBar?: boolean;
  children: ReactNode;
}

export default function StepLayout({
  direction,
  header,
  footer,
  hasFooterBar = true,
  children,
}: StepLayoutProps) {
  return (
    <div className={styles.step} data-direction={direction}>
      <div className={styles.scroller}>
        {header && <header className={styles.header}>{header}</header>}
        {children}
      </div>
      {footer && (
        <div className={styles.footer} data-bar={hasFooterBar}>
          {footer}
        </div>
      )}
    </div>
  );
}
