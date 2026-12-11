"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { Chip } from "./chip";
import { CheckIcon, ChevronDownIcon } from "./icons";
import { controlClass } from "./input";

export type MultiSelectOption = { value: string; label: string };

export type MultiSelectProps = {
  options: MultiSelectOption[];
  value: string[];
  onChange: (value: string[]) => void;
  /** Se muestra después de los chips ("Selecciona uno o ambos", "Agregar", "Otro…"). */
  placeholder?: string;
  /** Si es true, el placeholder es un campo de texto: Enter agrega un valor propio. */
  allowCustom?: boolean;
  /** Crea un <input type="hidden"> con los valores separados por coma. */
  name?: string;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  className?: string;
};

/** Campo con chips rojos removibles y una lista desplegable de opciones (selección múltiple). */
export function MultiSelect({
  options,
  value,
  onChange,
  placeholder,
  allowCustom,
  name,
  id,
  className,
  ...aria
}: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const labelOf = (v: string) => options.find((o) => o.value === v)?.label ?? v;
  const toggle = (v: string) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);

  const addDraft = () => {
    const v = draft.trim();
    if (v && !value.includes(v)) onChange([...value, v]);
    setDraft("");
  };

  const onInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addDraft();
    } else if (e.key === "Backspace" && !draft && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div
      ref={rootRef}
      className={cn("relative", className)}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
    >
      {name && <input type="hidden" name={name} value={value.join(",")} />}

      <div
        className={cn(
          controlClass,
          "flex min-h-10 flex-wrap items-center gap-1.5 py-1 pr-9 focus-within:border-ink focus-within:ring-2 focus-within:ring-ink/15",
        )}
      >
        {value.map((v) => (
          <Chip key={v} onRemove={() => toggle(v)} removeLabel={`Quitar ${labelOf(v)}`}>
            {labelOf(v)}
          </Chip>
        ))}

        {allowCustom ? (
          <input
            id={id}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onInputKeyDown}
            onFocus={() => setOpen(true)}
            onBlur={addDraft}
            placeholder={placeholder}
            className="min-w-24 flex-1 bg-transparent px-1 text-[15px] outline-none placeholder:text-muted"
            {...aria}
          />
        ) : (
          <button
            type="button"
            id={id}
            role="combobox"
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-controls={open ? listId : undefined}
            onClick={() => setOpen((o) => !o)}
            className="min-h-7 min-w-24 flex-1 px-1 text-left text-[15px] text-muted outline-none"
            {...aria}
          >
            {placeholder}
          </button>
        )}

        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => setOpen((o) => !o)}
          className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-muted"
        >
          <ChevronDownIcon className={cn("size-4 transition-transform", open && "rotate-180")} />
        </button>
      </div>

      {open && options.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          aria-multiselectable="true"
          className="absolute inset-x-0 top-full z-20 mt-1 max-h-60 overflow-auto rounded-md border border-line bg-white p-1 shadow-card"
        >
          {options.map((o) => {
            const selected = value.includes(o.value);
            return (
              <li key={o.value} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => toggle(o.value)}
                  className="flex w-full items-center justify-between rounded px-3 py-2 text-left text-[15px] hover:bg-background focus-visible:bg-background focus-visible:outline-none"
                >
                  {o.label}
                  {selected && <CheckIcon className="size-4 text-brand" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
