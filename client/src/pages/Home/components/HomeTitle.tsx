import shared from "../../../ui/shared.module.css";
import styles from "./HomePage.module.css";

// The page's one h1 (LAY-08), shared by every state of the screen.
export default function HomeTitle({ subtitle }: { subtitle?: string }) {
  const name = window.sessionStorage.getItem("name");
  return (
    <>
      <h1 className={styles.title}>{name ? `${name}'s lifts` : "Your lifts"}</h1>
      {subtitle && <p className={shared.muted}>{subtitle}</p>}
    </>
  );
}
