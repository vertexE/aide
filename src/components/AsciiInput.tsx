import type { InputHTMLAttributes } from "react";

type AsciiInputProps = InputHTMLAttributes<HTMLInputElement>;

export function AsciiInput({ className = "", type = "text", ...props }: AsciiInputProps) {
  return (
    <input
      {...props}
      className={`ascii-input${className ? ` ${className}` : ""}`}
      type={type}
    />
  );
}
