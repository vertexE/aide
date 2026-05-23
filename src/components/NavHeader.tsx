import { NAV_REGION_ID } from "../app/navigationRegions";
import { useNavigation } from "../app/providers/NavigationProvider";
import type { ScreenDefinition } from "../app/screens";
import styles from "./NavHeader.module.css";

type NavHeaderProps = {
  items: ScreenDefinition[];
};

export function NavHeader({ items }: NavHeaderProps) {
  const { currentScreen, focusItem, isHighlighted } = useNavigation();

  return (
    <header className={styles.header} aria-label="Primary">
      {items.map((item, index) => {
        const highlighted = isHighlighted(NAV_REGION_ID, index);

        return (
          <button
            key={`${item.index}-${item.label}`}
            className={`${styles.navLink}${
              item.id === currentScreen ? ` ${styles.navLinkCurrent}` : ""
            }${highlighted ? ` ${styles.navLinkHighlighted}` : ""}`}
            onClick={() => focusItem(NAV_REGION_ID, index)}
            onFocus={() => focusItem(NAV_REGION_ID, index)}
            type="button"
          >
            <span>[{item.index} {item.label}]</span>
          </button>
        );
      })}
    </header>
  );
}
