import type { ButtonHTMLAttributes, PropsWithChildren } from "react";

type TextButtonProps = PropsWithChildren<ButtonHTMLAttributes<HTMLButtonElement>>;

export function TextButton({ children, className = "", ...props }: TextButtonProps) {
  return (
    <button
      {...props}
      className={`text-button${className ? ` ${className}` : ""}`}
      type={props.type ?? "button"}
    >
      <span aria-hidden="true">[</span>
      <span>{children}</span>
      <span aria-hidden="true">]</span>
    </button>
  );
}
