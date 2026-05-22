import type { InputHTMLAttributes } from "react";
import styles from "./AsciiInput.module.css";

type AsciiInputProps = InputHTMLAttributes<HTMLInputElement>;

export function AsciiInput({ className = "", type = "text", ...props }: AsciiInputProps) {
  return (
    <input
      {...props}
      className={`${styles.input}${className ? ` ${className}` : ""}`}
      type={type}
    />
  );
}
