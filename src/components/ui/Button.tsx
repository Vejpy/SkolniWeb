import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./Button.module.css";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md";

interface StyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  icon?: ReactNode;
}

export function buttonClass({ variant = "secondary", size = "md", block }: StyleProps, extra?: string) {
  return [styles.btn, styles[variant], size === "sm" && styles.sm, block && styles.block, extra].filter(Boolean).join(" ");
}

export interface ButtonProps extends StyleProps, ButtonHTMLAttributes<HTMLButtonElement> {}

export function Button({ variant, size, block, icon, className, children, type = "button", ...rest }: ButtonProps) {
  return (
    <button type={type} className={buttonClass({ variant, size, block }, className)} {...rest}>
      {icon}
      {children}
    </button>
  );
}

export interface ButtonLinkProps extends StyleProps, Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string;
  /** Externí odkaz (Google služby) – otevře se v nové záložce. */
  external?: boolean;
}

export function ButtonLink({ variant, size, block, icon, className, children, href, external, ...rest }: ButtonLinkProps) {
  const cls = buttonClass({ variant, size, block }, className);
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls} {...rest}>
        {icon}
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      {icon}
      {children}
    </Link>
  );
}
