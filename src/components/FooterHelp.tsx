import { KEYBOARD_HELP } from "../app/navigation";
import styles from "./FooterHelp.module.css";

export function FooterHelp() {
  return (
    <footer aria-label="Keyboard shortcuts" className={styles.footer}>
      {KEYBOARD_HELP.map((shortcut) => (
        <div className={styles.shortcut} key={`${shortcut.help}-${shortcut.keys.map((key) => key.key).join("-")}`}>
          <div className={styles.keys} aria-hidden="true">
            {shortcut.keys.map((key) => (
              <span className={styles.keycap} key={key.key}>
                {key.label}
              </span>
            ))}
          </div>
          <span className={styles.label}>{shortcut.help}</span>
        </div>
      ))}
    </footer>
  );
}
