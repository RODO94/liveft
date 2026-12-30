import { Link } from "@tanstack/react-router";
import Wordmark from "../../../ui/Wordmark/Wordmark";
import styles from "./HomeHeader.module.css";

export default function HomeHeader() {
  return (
    <header className={styles.header}>
      <Wordmark />
      <Link to='/who' className={styles.switch}>
        Switch person
      </Link>
    </header>
  );
}
