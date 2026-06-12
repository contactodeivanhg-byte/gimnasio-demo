"use client";

import { useEffect, useMemo, useState } from "react";
import {
  SCHEDULE, DAY_NAMES, CAPACITY, classId, formatTime12, type Session,
} from "./gym";
import { useReservations, getCount, reserve } from "./store";

/* ============ MODAL DE RESERVA ============ */

type Target = { id: string; clase: string; dayLabel: string; time12: string };

function BookingModal({
  target,
  onClose,
}: {
  target: Target;
  onClose: () => void;
}) {
  useReservations();
  const [name, setName] = useState("");
  const [done, setDone] = useState<number | null>(null);
  const [error, setError] = useState("");

  const capacity = CAPACITY[target.clase] ?? 12;
  const count = getCount(target.id);
  const left = capacity - count;

  const submit = () => {
    const result = reserve(target.id, name, capacity);
    if (result.ok) {
      setDone(result.position);
      setError("");
    } else {
      setError(result.reason);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#111010]/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-[#1A1816] border border-[#F0EBE1]/10 p-8 sm:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        {done === null ? (
          <>
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#C4622D] mb-3">
              Reservar lugar
            </p>
            <h3 className="font-serif text-3xl font-light mb-1">
              {target.clase}
            </h3>
            <p className="text-sm text-[#F0EBE1]/40 mb-6">
              {target.dayLabel} · {target.time12} ·{" "}
              <span className={left <= 2 ? "text-[#C4622D]" : ""}>
                {left} {left === 1 ? "cupo" : "cupos"} disponibles
              </span>
            </p>

            {left > 0 ? (
              <>
                <label className="block text-xs uppercase tracking-wider text-[#F0EBE1]/40 mb-2">
                  Tu nombre
                </label>
                <input
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && submit()}
                  placeholder="Ej. Ana Martínez"
                  className="w-full px-5 py-3.5 rounded-xl bg-[#111010] border border-[#F0EBE1]/10 text-[#F0EBE1] placeholder:text-[#F0EBE1]/20 outline-none focus:border-[#C4622D] transition-colors duration-300 mb-3"
                />
                {error && (
                  <p className="text-xs text-[#C4622D] mb-3">{error}</p>
                )}
                <div className="flex items-center gap-3 mt-4">
                  <button
                    onClick={submit}
                    className="px-7 py-3.5 bg-[#C4622D] text-[#F0EBE1] rounded-full text-sm font-semibold uppercase tracking-wider transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:scale-[1.04] hover:bg-[#D26F38] active:scale-[0.96]"
                  >
                    Confirmar
                  </button>
                  <button
                    onClick={onClose}
                    className="text-xs text-[#F0EBE1]/30 underline underline-offset-4 hover:text-[#F0EBE1]/60 transition-colors duration-300"
                  >
                    Cancelar
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="font-serif italic text-xl text-[#F0EBE1]/60 mb-6">
                  Esta clase ya está llena.
                </p>
                <button
                  onClick={onClose}
                  className="px-7 py-3.5 rounded-full text-sm font-medium text-[#F0EBE1]/60 border border-[#F0EBE1]/15 hover:text-[#F0EBE1] hover:border-[#F0EBE1]/30 transition-all duration-300"
                >
                  Ver otros horarios
                </button>
              </>
            )}
          </>
        ) : (
          <div className="text-center py-4">
            <p className="font-serif italic text-4xl text-[#C4622D] mb-4">
              ¡Listo!
            </p>
            <p className="text-base text-[#F0EBE1]/70 mb-2">
              Tu lugar en <span className="text-[#F0EBE1]">{target.clase}</span> está reservado.
            </p>
            <p className="text-sm text-[#F0EBE1]/40 mb-8">
              {target.dayLabel} · {target.time12} — Eres el{" "}
              <span className="text-[#C4622D]">#{done}</span> de {capacity}.
            </p>
            <button
              onClick={onClose}
              className="px-8 py-3.5 bg-[#F0EBE1] text-[#111010] rounded-full text-sm font-semibold transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:scale-[1.04] active:scale-[0.96]"
            >
              Cerrar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============ 1. TABLERO EN VIVO ============ */

type Upcoming = Target & { date: Date };

function getUpcoming(now: Date, count: number): Upcoming[] {
  const result: Upcoming[] = [];
  for (let offset = 0; offset <= 7 && result.length < count; offset++) {
    const d = new Date(now);
    d.setDate(d.getDate() + offset);
    const sessions = SCHEDULE[d.getDay()] || [];
    for (const s of sessions) {
      const [h, m] = s.time.split(":").map(Number);
      const sessionDate = new Date(d);
      sessionDate.setHours(h, m, 0, 0);
      if (sessionDate > now) {
        const dayLabel =
          offset === 0 ? "Hoy" : offset === 1 ? "Mañana" : DAY_NAMES[d.getDay()];
        result.push({
          id: classId(d, s),
          date: sessionDate,
          clase: s.clase,
          dayLabel,
          time12: formatTime12(s.time),
        });
        if (result.length >= count) break;
      }
    }
  }
  return result;
}

function countdown(now: Date, target: Date) {
  const diff = Math.max(0, target.getTime() - now.getTime());
  const totalMin = Math.floor(diff / 60000);
  const h = Math.floor(totalMin / 60);
  const min = totalMin % 60;
  if (h >= 24) {
    const days = Math.floor(h / 24);
    return `en ${days} día${days > 1 ? "s" : ""}`;
  }
  if (h > 0) return `en ${h}h ${min}min`;
  return `en ${min} min`;
}

export function LiveBoard() {
  useReservations();
  const [now, setNow] = useState<Date | null>(null);
  const [target, setTarget] = useState<Target | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const upcoming = useMemo(() => (now ? getUpcoming(now, 3) : []), [now]);

  return (
    <>
      <div className="rounded-2xl bg-[#0B0A09] border border-[#F0EBE1]/10 overflow-hidden font-mono">
        <div className="flex items-center justify-between px-5 py-3 border-b border-[#F0EBE1]/10">
          <span className="text-[10px] uppercase tracking-[0.25em] text-[#F0EBE1]/40">
            Próximas clases
          </span>
          <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#C4622D]">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-[#C4622D] opacity-60 animate-ping" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#C4622D]" />
            </span>
            En vivo
          </span>
        </div>

        {!now ? (
          <div className="px-5 py-8 text-center text-xs text-[#F0EBE1]/30">
            Cargando horarios…
          </div>
        ) : (
          upcoming.map((u, i) => {
            const capacity = CAPACITY[u.clase] ?? 12;
            const spots = capacity - getCount(u.id);
            return (
              <button
                key={u.id}
                onClick={() => setTarget(u)}
                className={`w-full text-left flex items-center justify-between gap-3 px-5 py-4 transition-colors duration-300 hover:bg-[#C4622D]/10 ${
                  i !== 0 ? "border-t border-[#F0EBE1]/5" : ""
                }`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="text-xs text-[#F0EBE1]/30 w-14 shrink-0">
                    {u.dayLabel}
                  </span>
                  <span className={`text-sm truncate ${i === 0 ? "text-[#F0EBE1]" : "text-[#F0EBE1]/60"}`}>
                    {u.clase}
                  </span>
                </div>
                <div className="flex items-center gap-4 shrink-0 text-right">
                  <span className="text-xs text-[#F0EBE1]/40">{u.time12}</span>
                  <span className={`text-xs w-20 ${
                    spots === 0
                      ? "text-[#F0EBE1]/25 line-through"
                      : spots <= 2
                      ? "text-[#C4622D]"
                      : "text-[#F0EBE1]/40"
                  }`}>
                    {spots === 0 ? "Lleno" : `${spots} cupos`}
                  </span>
                  {i === 0 && (
                    <span className="text-xs text-[#C4622D] hidden sm:inline">
                      {countdown(now, u.date)}
                    </span>
                  )}
                </div>
              </button>
            );
          })
        )}

        <div className="px-5 py-3 border-t border-[#F0EBE1]/10 text-[10px] text-[#F0EBE1]/25 uppercase tracking-[0.2em]">
          Toca una clase para reservar tu lugar
        </div>
      </div>
      {target && <BookingModal target={target} onClose={() => setTarget(null)} />}
    </>
  );
}

/* ============ 2. QUIZ ENCUENTRA TU CLASE ============ */

type Goal = "fuerza" | "quemar" | "movilidad";
type Level = "nuevo" | "activo";

const RESULTS: Record<Goal, { clase: string; pitch: string }> = {
  fuerza: {
    clase: "Funcional",
    pitch: "Fuerza real con movimientos compuestos. Técnica primero, peso después.",
  },
  quemar: {
    clase: "HIIT",
    pitch: "Máxima quema en 45 minutos. Intervalos que aceleran tu metabolismo por horas.",
  },
  movilidad: {
    clase: "Movilidad",
    pitch: "Recupera rangos de movimiento, elimina dolores y muévete como debes.",
  },
};

export function ClassFinder() {
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [level, setLevel] = useState<Level | null>(null);

  const result = goal ? RESULTS[goal] : null;

  const reset = () => {
    setStep(0);
    setGoal(null);
    setLevel(null);
  };

  const Pill = ({
    children,
    onClick,
  }: {
    children: React.ReactNode;
    onClick: () => void;
  }) => (
    <button
      onClick={onClick}
      className="px-6 py-3.5 rounded-full border border-[#F0EBE1]/15 text-sm text-[#F0EBE1]/70 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-[#C4622D] hover:text-[#F0EBE1] hover:bg-[#C4622D]/10 active:scale-[0.96] text-left"
    >
      {children}
    </button>
  );

  return (
    <div className="rounded-3xl bg-[#1A1816] border border-[#F0EBE1]/5 p-8 sm:p-12">
      {step === 0 && (
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#C4622D] mb-4">
            Pregunta 1 de 2
          </p>
          <h3 className="font-serif text-2xl sm:text-3xl font-light mb-8">
            ¿Cuál es tu meta principal?
          </h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <Pill onClick={() => { setGoal("fuerza"); setStep(1); }}>
              💪 Ganar fuerza
            </Pill>
            <Pill onClick={() => { setGoal("quemar"); setStep(1); }}>
              🔥 Quemar grasa
            </Pill>
            <Pill onClick={() => { setGoal("movilidad"); setStep(1); }}>
              🧘 Moverme mejor
            </Pill>
          </div>
        </div>
      )}

      {step === 1 && (
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#C4622D] mb-4">
            Pregunta 2 de 2
          </p>
          <h3 className="font-serif text-2xl sm:text-3xl font-light mb-8">
            ¿Hace cuánto no entrenas?
          </h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <Pill onClick={() => { setLevel("nuevo"); setStep(2); }}>
              Estoy empezando (o regresando)
            </Pill>
            <Pill onClick={() => { setLevel("activo"); setStep(2); }}>
              Ya entreno seguido
            </Pill>
          </div>
        </div>
      )}

      {step === 2 && result && (
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#C4622D] mb-4">
            Tu clase ideal
          </p>
          <h3 className="font-serif italic font-light text-4xl sm:text-6xl text-[#C4622D] mb-5">
            {result.clase}
          </h3>
          <p className="text-base text-[#F0EBE1]/50 leading-relaxed max-w-md mb-3">
            {result.pitch}
          </p>
          <p className="text-sm text-[#F0EBE1]/35 mb-8">
            {level === "nuevo"
              ? "Perfecta para empezar — el coach adapta todo a tu nivel desde el primer día."
              : "Vas a encontrar el reto que buscas. Trae todo."}
          </p>
          <div className="flex items-center gap-4 flex-wrap">
            <a
              href="#horario"
              className="px-7 py-3.5 bg-[#C4622D] text-[#F0EBE1] rounded-full text-sm font-semibold uppercase tracking-wider transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:scale-[1.04] hover:bg-[#D26F38] active:scale-[0.96]"
            >
              Reservar {result.clase}
            </a>
            <button
              onClick={reset}
              className="text-xs text-[#F0EBE1]/30 underline underline-offset-4 hover:text-[#F0EBE1]/60 transition-colors duration-300"
            >
              Volver a empezar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============ 3. HORARIO INTERACTIVO ============ */

const DAY_TABS = [
  { label: "Hoy", offset: 0 },
  { label: "Mañana", offset: 1 },
  { label: "Pasado", offset: 2 },
];

export function Schedule() {
  useReservations();
  const [mounted, setMounted] = useState(false);
  const [offset, setOffset] = useState(0);
  const [target, setTarget] = useState<Target | null>(null);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div id="horario" className="rounded-2xl bg-[#1A1816] border border-[#F0EBE1]/5 px-7 py-10 text-center text-xs text-[#F0EBE1]/30">
        Cargando horario…
      </div>
    );
  }

  const base = new Date();
  const date = new Date(base);
  date.setDate(date.getDate() + offset);
  const sessions = SCHEDULE[date.getDay()] || [];
  const dayLabel =
    offset === 0 ? "Hoy" : offset === 1 ? "Mañana" : DAY_NAMES[date.getDay()];

  return (
    <div id="horario">
      <div className="flex gap-2 mb-6 flex-wrap">
        {DAY_TABS.map((tab) => {
          const d = new Date(base);
          d.setDate(d.getDate() + tab.offset);
          const label =
            tab.offset === 2 ? DAY_NAMES[d.getDay()] : tab.label;
          return (
            <button
              key={tab.offset}
              onClick={() => setOffset(tab.offset)}
              className={`px-5 py-2.5 rounded-full text-sm transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.96] ${
                offset === tab.offset
                  ? "bg-[#F0EBE1] text-[#111010] font-medium"
                  : "border border-[#F0EBE1]/15 text-[#F0EBE1]/50 hover:text-[#F0EBE1] hover:border-[#F0EBE1]/30"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl bg-[#1A1816] border border-[#F0EBE1]/5 overflow-hidden">
        {sessions.length === 0 ? (
          <div className="px-7 py-10 text-center">
            <p className="font-serif italic text-xl text-[#F0EBE1]/40 mb-1">
              Cerrado — día de descanso
            </p>
            <p className="text-xs text-[#F0EBE1]/25">
              El músculo crece cuando descansas. Nos vemos el lunes.
            </p>
          </div>
        ) : (
          sessions.map((s, i) => {
            const id = classId(date, s);
            const capacity = CAPACITY[s.clase] ?? 12;
            const count = getCount(id);
            const spots = capacity - count;
            const pct = Math.round((count / capacity) * 100);
            return (
              <button
                key={id}
                onClick={() =>
                  setTarget({
                    id,
                    clase: s.clase,
                    dayLabel,
                    time12: formatTime12(s.time),
                  })
                }
                disabled={spots === 0}
                className={`group w-full text-left px-7 py-5 transition-colors duration-300 ${
                  i !== 0 ? "border-t border-[#F0EBE1]/5" : ""
                } ${spots === 0 ? "opacity-40 cursor-not-allowed" : "hover:bg-[#C4622D]/10"}`}
              >
                <div className="flex items-center justify-between mb-2.5">
                  <div className="flex items-center gap-6">
                    <span className="font-mono text-sm text-[#C4622D] w-12">
                      {s.time}
                    </span>
                    <span className="text-sm text-[#F0EBE1]/70 group-hover:text-[#F0EBE1] transition-colors duration-300">
                      {s.clase}
                    </span>
                  </div>
                  <span className={`text-xs ${
                    spots === 0
                      ? "text-[#F0EBE1]/30"
                      : spots <= 2
                      ? "text-[#C4622D]"
                      : "text-[#F0EBE1]/40"
                  }`}>
                    {spots === 0
                      ? "Lleno"
                      : spots <= 2
                      ? `¡Solo ${spots} ${spots === 1 ? "cupo" : "cupos"}!`
                      : `${spots} cupos · Reservar →`}
                  </span>
                </div>
                {/* barra de ocupación */}
                <div className="h-1 rounded-full bg-[#F0EBE1]/5 overflow-hidden ml-[72px]">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      pct >= 100 ? "bg-[#F0EBE1]/20" : "bg-[#C4622D]"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })
        )}
      </div>
      {target && <BookingModal target={target} onClose={() => setTarget(null)} />}
    </div>
  );
}