import { useEffect, useState } from "react";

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
    <div className="spinner" aria-live="polite">
      <span className="spinner-glyph" aria-hidden="true">
        {BRAILLE_FRAMES[frameIndex]}
      </span>
      {label ? <span className="spinner-label">{label}</span> : null}
    </div>
  );
}
