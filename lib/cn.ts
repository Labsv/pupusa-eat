/** Une clases de Tailwind ignorando valores vacíos. No resuelve conflictos entre clases. */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
