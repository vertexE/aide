import { useEffect, useState } from "react";
import styles from "./Spinner.module.css";

const BRAILLE_FRAMES = ["⣾", "⣽", "⣻", "⢿", "⡿", "⣟", "⣯", "⣷"];

type SpinnerProps = {
  label?: string;
  speed?: number;
};

export function Spinner({ label, speed = 120 }: SpinnerProps) {
  const [frameIndex, setFrameIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setFrameIndex((current) => (current + 1) % BRAILLE_FRAMES.length);
    }, speed);

    return () => {
      window.clearInterval(interval);
    };
  }, [speed]);

  return (
    <span className={styles.spinner} aria-live="polite">
      <span className={styles.glyph} aria-hidden="true">
        {BRAILLE_FRAMES[frameIndex]}
      </span>
      {label ? <span>{label}</span> : null}
    </span>
  );
}
