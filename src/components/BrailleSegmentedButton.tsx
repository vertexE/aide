import styles from "./BrailleSegmentedButton.module.css";

type SegmentedOption = {
  label: string;
  value: string;
};

type BrailleSegmentedButtonProps = {
  options: SegmentedOption[];
  selectedValue: string;
  onSelect: (value: string) => void;
  ariaLabel?: string;
  className?: string;
};

const BRAILLE_OVERLAY_ROWS = [
  Array.from({ length: 48 }, () => "⠿").join(""),
  Array.from({ length: 48 }, () => "⣶").join(""),
  Array.from({ length: 48 }, () => "⠿").join(""),
  Array.from({ length: 48 }, () => "⣶").join(""),
  Array.from({ length: 48 }, () => "⠿").join(""),
];

export function BrailleSegmentedButton({
  options,
  selectedValue,
  onSelect,
  ariaLabel,
  className = "",
}: BrailleSegmentedButtonProps) {
  return (
    <div
      aria-label={ariaLabel}
      className={`${styles.segmentedButton}${className ? ` ${className}` : ""}`}
      role="group"
    >
      {options.map((option) => {
        const isSelected = option.value === selectedValue;

        return (
          <button
            aria-pressed={isSelected}
            className={`${styles.segment}${isSelected ? ` ${styles.segmentSelected}` : ""}`}
            key={option.value}
            onClick={() => onSelect(option.value)}
            type="button"
          >
            {isSelected ? (
              <span aria-hidden="true" className={styles.segmentOverlay}>
                {BRAILLE_OVERLAY_ROWS.map((row, index) => (
                  <span className={styles.segmentOverlayRow} key={`${option.value}-${index}`}>
                    {row}
                  </span>
                ))}
              </span>
            ) : null}
            <span className={styles.segmentLabel}>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
