import styles from "./Wordmark.module.css";

// "Li_ve_ft" stepping down. The letters are decoration; the label is the name.
export default function Wordmark({ size = "small" }: { size?: "small" | "large" }) {
  return (
    <div role='img' aria-label='Liveft' className={styles.wordmark} data-size={size}>
      <span>Li</span>
      <span className={styles.mid}>_ve</span>
      <span className={styles.low}>_ft</span>
    </div>
  );
}
