import type { ButtonHTMLAttributes, PropsWithChildren } from "react";
import styles from "./TextButton.module.css";

type TextButtonProps = PropsWithChildren<ButtonHTMLAttributes<HTMLButtonElement>>;

export function TextButton({ children, className = "", ...props }: TextButtonProps) {
  return (
    <button
      {...props}
      className={`${styles.textButton}${className ? ` ${className}` : ""}`}
      type={props.type ?? "button"}
    >
      <span aria-hidden="true">[</span>
      <span>{children}</span>
      <span aria-hidden="true">]</span>
    </button>
  );
}
