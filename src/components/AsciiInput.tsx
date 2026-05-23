import { forwardRef, type InputHTMLAttributes } from "react";
import styles from "./AsciiInput.module.css";

type AsciiInputProps = InputHTMLAttributes<HTMLInputElement> & {
  isHighlighted?: boolean;
};

export const AsciiInput = forwardRef<HTMLInputElement, AsciiInputProps>(function AsciiInput(
  { className = "", isHighlighted = false, type = "text", ...props },
  ref,
) {
  return (
    <input
      {...props}
      className={`${styles.input}${isHighlighted ? ` ${styles.inputHighlighted}` : ""}${
        className ? ` ${className}` : ""
      }`}
      ref={ref}
      type={type}
    />
  );
});
