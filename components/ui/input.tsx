import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/** Clases base de todo control de formulario (Input, Select, Textarea, disparadores). */
export const controlClass =
  "w-full rounded-md border border-input bg-white px-3 text-[15px] text-foreground " +
  "placeholder:text-muted transition-colors hover:border-ink/50 " +
  "focus-visible:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/15 " +
  "disabled:cursor-not-allowed disabled:bg-background disabled:text-muted " +
  "aria-[invalid=true]:border-brand";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(controlClass, "h-10", className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(controlClass, "min-h-20 resize-y py-2.5", className)} {...props} />;
}
