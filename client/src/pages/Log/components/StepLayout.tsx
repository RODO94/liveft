import { Link, useSearch } from "@tanstack/react-router";
import { readLiftFilter, writeLiftFilter } from "../../../lifts/LiftFilters/filterLifts";
import { ReactNode } from "react";
import PageHeading from "../../../ui/PageHeading/PageHeading";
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

// Takes the filters back to "All lifts" (LIV-F8).
export function BackToAllLifts() {
  const search = useSearch({ strict: false });
  return (
    <Link to='/home' search={writeLiftFilter(readLiftFilter(search))} className={styles.back}>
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
  return (
    <PageHeading documentTitle={documentTitle} className={styles.title}>
      {children}
    </PageHeading>
  );
}

interface StepLayoutProps {
  header?: ReactNode;
  footer?: ReactNode;
  hasFooterBar?: boolean;
  children: ReactNode;
}

export default function StepLayout({
  header,
  footer,
  hasFooterBar = true,
  children,
}: StepLayoutProps) {
  return (
    <div className={styles.step}>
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
