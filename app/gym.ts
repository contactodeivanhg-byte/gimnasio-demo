/* Datos del gimnasio — compartidos entre la web y el panel admin */

export const GYM_NAME = "FORJA";

export type Session = { time: string; clase: string };

export const CAPACITY: Record<string, number> = {
  Funcional: 12,
  HIIT: 12,
  Movilidad: 15,
};

function weekday(): Session[] {
  return [
    { time: "06:00", clase: "Funcional" },
    { time: "07:00", clase: "HIIT" },
    { time: "08:00", clase: "Funcional" },
    { time: "18:00", clase: "Funcional" },
    { time: "19:00", clase: "HIIT" },
    { time: "20:00", clase: "Movilidad" },
  ];
}

export const SCHEDULE: Record<number, Session[]> = {
  0: [],
  1: weekday(),
  2: weekday(),
  3: weekday(),
  4: weekday(),
  5: weekday(),
  6: [
    { time: "08:00", clase: "Funcional" },
    { time: "09:00", clase: "HIIT" },
    { time: "10:00", clase: "Movilidad" },
  ],
};

export const DAY_NAMES = [
  "Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado",
];

/* ID único de cada sesión: 2026-06-12_07:00_HIIT */
export function classId(date: Date, session: Session) {
  const y = date.getFullYear();
  const m = (date.getMonth() + 1).toString().padStart(2, "0");
  const d = date.getDate().toString().padStart(2, "0");
  return `${y}-${m}-${d}_${session.time}_${session.clase}`;
}

export function formatTime12(time: string) {
  const [hRaw, m] = time.split(":").map(Number);
  const ampm = hRaw >= 12 ? "PM" : "AM";
  const h = hRaw % 12 || 12;
  return `${h}:${m.toString().padStart(2, "0")} ${ampm}`;
}