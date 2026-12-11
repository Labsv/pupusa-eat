"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { TogglePill } from "@/components/ui/chip";
import { ClockIcon } from "@/components/ui/icons";
import { Select } from "@/components/ui/select";

const DAYS = [
  { key: "lunes", short: "Lun", label: "Lunes" },
  { key: "martes", short: "Mar", label: "Martes" },
  { key: "miercoles", short: "Mié", label: "Miércoles" },
  { key: "jueves", short: "Jue", label: "Jueves" },
  { key: "viernes", short: "Vie", label: "Viernes" },
  { key: "sabado", short: "Sáb", label: "Sábado" },
  { key: "domingo", short: "Dom", label: "Domingo" },
] as const;

type DayKey = (typeof DAYS)[number]["key"];
type Day = { open: boolean; from: string; to: string };
type Week = Record<DayKey, Day>;

const COLLAPSED_DAYS = 2;

const timeOptions = Array.from({ length: 38 }, (_, i) => {
  const minutes = 5 * 60 + i * 30;
  const hours = Math.floor(minutes / 60);
  const mins = String(minutes % 60).padStart(2, "0");
  const value = `${String(hours).padStart(2, "0")}:${mins}`;
  const label = `${String(hours % 12 || 12).padStart(2, "0")}:${mins} ${hours < 12 ? "a. m." : "p. m."}`;
  return (
    <option key={value} value={value}>
      {label}
    </option>
  );
});

const initialWeek = Object.fromEntries(
  DAYS.map(({ key }) => [key, { open: key !== "domingo", from: "07:00", to: "21:00" }]),
) as Week;

export function HorarioSection() {
  const [week, setWeek] = useState<Week>(initialWeek);
  const [expanded, setExpanded] = useState(false);

  const openDays = DAYS.filter(({ key }) => week[key].open);
  const collapsible = openDays.length > COLLAPSED_DAYS;

  const horario = Object.fromEntries(
    DAYS.map(({ key }) => {
      const { open, from, to } = week[key];
      return [key, open ? { abierto: true, desde: from, hasta: to } : { abierto: false }];
    }),
  );

  function update(key: DayKey, patch: Partial<Day>) {
    setWeek((current) => ({ ...current, [key]: { ...current[key], ...patch } }));
  }

  function copyMonday() {
    const { from, to } = week.lunes;
    setWeek((current) =>
      Object.fromEntries(
        DAYS.map(({ key }) => [key, current[key].open ? { ...current[key], from, to } : current[key]]),
      ) as Week,
    );
  }

  return (
    <Card>
      <CardHeader
        title="Horario de atención"
        description="Selecciona los días que abres y luego el rango de horas para cada día."
      />
      <input type="hidden" name="horario" value={JSON.stringify(horario)} />

      <div role="group" aria-label="Días de atención" className="flex flex-wrap gap-2">
        {DAYS.map(({ key, short, label }) => (
          <TogglePill
            key={key}
            selected={week[key].open}
            aria-label={label}
            onClick={() => update(key, { open: !week[key].open })}
          >
            {short}
          </TogglePill>
        ))}
      </div>

      {openDays.length > 0 && (
        <div className="mt-4 flex flex-col gap-4 md:mt-5 md:gap-3.5">
          {openDays.map(({ key, label }, index) => {
            const { from, to } = week[key];
            const invalid = to <= from;
            const hidden = !expanded && index >= COLLAPSED_DAYS && !invalid;
            const errorId = `horario-${key}-error`;

            return (
              <div key={key} className={hidden ? "hidden md:block" : undefined}>
                <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-3">
                  <span className="text-[15px] text-ink md:w-24 md:shrink-0">{label}</span>
                  <div className="flex items-center gap-2.5 md:gap-3">
                    <Select
                      icon={<ClockIcon />}
                      aria-label={`${label}: hora de apertura`}
                      aria-invalid={invalid}
                      aria-describedby={invalid ? errorId : undefined}
                      wrapperClassName="min-w-0 flex-1 md:w-37 md:flex-none"
                      value={from}
                      onChange={(e) => update(key, { from: e.target.value })}
                    >
                      {timeOptions}
                    </Select>
                    <span className="text-sm text-muted">a</span>
                    <Select
                      icon={<ClockIcon />}
                      aria-label={`${label}: hora de cierre`}
                      aria-invalid={invalid}
                      aria-describedby={invalid ? errorId : undefined}
                      wrapperClassName="min-w-0 flex-1 md:w-37 md:flex-none"
                      value={to}
                      onChange={(e) => update(key, { to: e.target.value })}
                    >
                      {timeOptions}
                    </Select>
                  </div>
                </div>
                {invalid && (
                  <p id={errorId} role="alert" className="mt-2 text-sm text-brand md:pl-27">
                    La hora de cierre debe ser posterior a la de apertura.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-4 md:mt-5">
        <div className={collapsible && !expanded ? "hidden md:block" : undefined}>
          <Button variant="ghost" onClick={copyMonday} disabled={!week.lunes.open}>
            Copiar el horario del lunes a todos
          </Button>
        </div>
        {collapsible && (
          <div className="md:hidden">
            <Button variant="ghost" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}>
              {expanded ? "Ver menos" : `Ver los ${openDays.length} días`}
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
