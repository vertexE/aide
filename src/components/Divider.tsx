import styles from "./Divider.module.css";

type DividerProps = {
  length?: number;
};

export function Divider({ length = 160 }: DividerProps) {
  const line = "─".repeat(Math.max(length, 8));

  return (
    <div className={styles.divider} aria-hidden="true">
      <span className={styles.line}>{line}</span>
    </div>
  );
}
