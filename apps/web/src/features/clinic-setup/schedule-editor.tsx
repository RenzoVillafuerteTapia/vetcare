import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { WEEKDAYS, type ScheduleEntry } from "./labels";

interface ScheduleEditorProps {
  value: ScheduleEntry[];
  onChange: (value: ScheduleEntry[]) => void;
  error?: string | null | undefined;
  /** Texto para los días sin franjas: "Cerrado" en la sede, "No atiende" en un recurso. */
  emptyLabel: string;
}

/** Franjas por día de la semana, en hora de la sede. Un día sin franjas no atiende. */
export function ScheduleEditor({ value, onChange, error, emptyLabel }: ScheduleEditorProps) {
  const update = (index: number, patch: Partial<ScheduleEntry>) =>
    onChange(value.map((entry, i) => (i === index ? { ...entry, ...patch } : entry)));

  return (
    // Contenedor: las columnas dependen del ancho de la tarjeta (a veces a media pantalla), no de la
    // ventana. Angosto: todo apilado; medio: día | franjas, con las acciones debajo; ancho: tres
    // columnas.
    <fieldset
      className="@container grid min-w-0 gap-3"
      aria-describedby={error ? "schedule-error" : undefined}
    >
      <legend className="sr-only">Horario semanal</legend>
      <ul className="grid gap-1">
        {WEEKDAYS.map((day, weekday) => {
          const ranges = value
            .map((entry, index) => ({ entry, index }))
            .filter(({ entry }) => entry.weekday === weekday);
          return (
            <li
              key={day}
              className="grid gap-x-3 gap-y-1.5 rounded-2xl bg-sidebar px-3 py-2 @md:grid-cols-[6rem_minmax(0,1fr)] @md:items-start @2xl:grid-cols-[6rem_minmax(0,1fr)_auto]"
            >
              <span className="text-sm font-semibold @md:pt-2">{day}</span>
              <div className="grid min-w-0 gap-2">
                {ranges.length === 0 ? (
                  <span className="pt-2 text-sm text-muted-foreground">{emptyLabel}</span>
                ) : null}
                {ranges.map(({ entry, index }, position) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input
                      type="time"
                      step={300}
                      aria-label={`${day}, franja ${position + 1}, inicio`}
                      value={entry.start}
                      onChange={(event) => update(index, { start: event.target.value })}
                      className="h-9 w-28 min-w-0"
                    />
                    <span aria-hidden className="text-muted-foreground">
                      a
                    </span>
                    <Input
                      type="time"
                      step={300}
                      aria-label={`${day}, franja ${position + 1}, fin`}
                      value={entry.end}
                      onChange={(event) => update(index, { end: event.target.value })}
                      className="h-9 w-28 min-w-0"
                    />
                    {entry.end === "00:00" ? (
                      <span className="hidden shrink-0 text-xs text-muted-foreground @sm:inline">
                        (medianoche)
                      </span>
                    ) : null}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="shrink-0"
                      aria-label={`Quitar la franja ${position + 1} del ${day.toLowerCase()}`}
                      onClick={() => onChange(value.filter((_, i) => i !== index))}
                    >
                      <Trash2 aria-hidden />
                    </Button>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 @md:col-start-2 @2xl:col-start-auto @2xl:justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`Abrir el ${day.toLowerCase()} las 24 horas`}
                  title="De 00:00 a 00:00 (medianoche)"
                  onClick={() =>
                    onChange([
                      ...value.filter((entry) => entry.weekday !== weekday),
                      {
                        weekday: weekday as ScheduleEntry["weekday"],
                        start: "00:00",
                        end: "00:00",
                      },
                    ])
                  }
                >
                  24 h
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label={`Agregar franja el ${day.toLowerCase()}`}
                  onClick={() =>
                    onChange([
                      ...value,
                      {
                        weekday: weekday as ScheduleEntry["weekday"],
                        start: ranges.at(-1)?.entry.end || "09:00",
                        end: "",
                      },
                    ])
                  }
                >
                  <Plus aria-hidden />
                  Franja
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-muted-foreground">
        Usa 00:00 como hora de fin para atender hasta la medianoche.
      </p>
      {error ? (
        <p id="schedule-error" role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
