import { useState } from "react";
import { BrailleSegmentedButton } from "../../components/BrailleSegmentedButton";
import styles from "./SettingsScreen.module.css";

const themeOptions = [
  { label: "light", value: "light" },
  { label: "dark", value: "dark" },
];

export function SettingsScreen() {
  const [selectedTheme, setSelectedTheme] = useState("light");

  return (
    <section className={styles.settingsScreenSection}>
      <div className={styles.settingsThemeRow}>
        <span>theme:</span>
        <BrailleSegmentedButton
          ariaLabel="Theme"
          className={styles.settingsThemeSegments}
          onSelect={setSelectedTheme}
          options={themeOptions}
          selectedValue={selectedTheme}
        />
      </div>
    </section>
  );
}
