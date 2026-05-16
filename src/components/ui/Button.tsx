import { type ButtonHTMLAttributes } from "react";
import { clsx } from "clsx";

type Variant = "primary" | "outline" | "ghost";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

const styles: Record<Variant, string> = {
  primary: "bg-brand-500 hover:bg-brand-600 text-white",
  outline: "border border-gray-600 hover:border-brand-500 text-gray-200",
  ghost: "text-gray-400 hover:text-white",
};

export function Button({ variant = "primary", className, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      className={clsx(
        "px-4 py-2 rounded-xl font-semibold text-sm transition disabled:opacity-50",
        styles[variant],
        className
      )}
    />
  );
}
