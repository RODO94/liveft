import { Link } from "@tanstack/react-router";
import PageHeading from "../../../ui/PageHeading/PageHeading";
import styles from "./LiftHeader.module.css";

export default function LiftHeader({ liftName }: { liftName: string }) {
  return (
    <header className={styles.header}>
      <Link to='/home' className={styles.back}>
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
        All lifts
      </Link>
      <PageHeading documentTitle={liftName} className={styles.title}>
        {liftName}
      </PageHeading>
    </header>
  );
}
