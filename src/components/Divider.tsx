type DividerProps = {
  label?: string;
  length?: number;
};

export function Divider({ label, length = 24 }: DividerProps) {
  const line = "-".repeat(Math.max(length, 4));

  if (!label) {
    return (
      <div className="ascii-divider" aria-hidden="true">
        {line}
      </div>
    );
  }

  return (
    <div className="ascii-divider" aria-label={label} role="separator">
      <span>{label}</span>
      <span className="ascii-divider-line" aria-hidden="true">
        {line}
      </span>
    </div>
  );
}
