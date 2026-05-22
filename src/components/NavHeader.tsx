import { useNavigation } from "../app/providers/NavigationProvider";
import type { ScreenDefinition } from "../app/screens";
import styles from "./NavHeader.module.css";

type NavHeaderProps = {
  items: ScreenDefinition[];
};

export function NavHeader({ items }: NavHeaderProps) {
  const { currentScreen, setCurrentScreen } = useNavigation();

  return (
    <header className={styles.header} aria-label="Primary">
      {items.map((item) => (
        <button
          key={`${item.index}-${item.label}`}
          className={`${styles.navLink}${
            item.id === currentScreen ? ` ${styles.navLinkActive}` : ""
          }`}
          onClick={() => setCurrentScreen(item.id)}
          type="button"
        >
          <span>[{item.index} {item.label}]</span>
        </button>
      ))}
    </header>
  );
}
