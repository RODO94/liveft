import shared from "../../../ui/shared.module.css";
import PageHeading from "../../../ui/PageHeading/PageHeading";
import styles from "./HomePage.module.css";

// The page's one h1 (LAY-08), shared by every state of the screen.
export default function HomeTitle({ subtitle }: { subtitle?: string }) {
  const name = window.sessionStorage.getItem("name");
  const title = name ? `${name}'s lifts` : "Your lifts";
  return (
    <>
      <PageHeading documentTitle={title} className={styles.title}>
        {title}
      </PageHeading>
      {subtitle && <p className={shared.muted}>{subtitle}</p>}
    </>
  );
}
