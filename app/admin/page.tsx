"use client";

/* Panel del dueño — /admin
   Ve los inscritos de cada clase y manda la lista por WhatsApp con un clic. */

import { useEffect, useState } from "react";
import {
  SCHEDULE, DAY_NAMES, CAPACITY, classId, formatTime12, GYM_NAME,
} from "../gym";
import { useReservations, getAttendees, resetDemo } from "../store";

const ADMIN_PIN = "forja2026";

export default function AdminPage() {
  useReservations();
  const [mounted, setMounted] = useState(false);
  const [pin, setPin] = useState("");
  const [authed, setAuthed] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  if (!authed) {
    return (
      <main className="min-h-screen bg-[#111010] text-[#F0EBE1] antialiased flex items-center justify-center p-6">
        <div className="w-full max-w-sm rounded-3xl bg-[#1A1816] border border-[#F0EBE1]/10 p-10 text-center">
          <p className="font-serif text-2xl font-semibold mb-1">
            {GYM_NAME}<span className="text-[#C4622D]">.</span>
          </p>
          <p className="text-xs text-[#F0EBE1]/40 mb-8 uppercase tracking-widest">
            Panel del coach
          </p>
          <input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && pin === ADMIN_PIN && setAuthed(true)}
            placeholder="PIN de acceso"
            className="w-full px-5 py-3.5 rounded-xl bg-[#111010] border border-[#F0EBE1]/10 text-center text-[#F0EBE1] placeholder:text-[#F0EBE1]/20 outline-none focus:border-[#C4622D] transition-colors duration-300 mb-4"
          />
          <button
            onClick={() => pin === ADMIN_PIN && setAuthed(true)}
            className="w-full px-7 py-3.5 bg-[#C4622D] text-[#F0EBE1] rounded-full text-sm font-semibold uppercase tracking-wider transition-all duration-300 hover:bg-[#D26F38] active:scale-[0.97]"
          >
            Entrar
          </button>
          {pin && pin !== ADMIN_PIN && (
            <p className="text-xs text-[#C4622D] mt-3">PIN incorrecto</p>
          )}
        </div>
      </main>
    );
  }

  const days = [0, 1].map((offset) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return {
      date: d,
      label: offset === 0 ? "Hoy" : "Mañana",
      dayName: DAY_NAMES[d.getDay()],
      sessions: SCHEDULE[d.getDay()] || [],
    };
  });

  return (
    <main className="min-h-screen bg-[#111010] text-[#F0EBE1] antialiased">
      <nav className="border-b border-[#F0EBE1]/5">
        <div className="mx-auto max-w-3xl px-6 h-16 flex items-center justify-between">
          <span className="font-serif text-lg font-semibold">
            {GYM_NAME}<span className="text-[#C4622D]">.</span>{" "}
            <span className="text-xs font-sans font-normal text-[#F0EBE1]/40 ml-2 uppercase tracking-widest">
              Panel del coach
            </span>
          </span>
          <button
            onClick={() => {
              if (confirm("¿Resetear la demo con datos nuevos?")) resetDemo();
            }}
            className="text-xs text-[#F0EBE1]/30 underline underline-offset-4 hover:text-[#F0EBE1]/60 transition-colors duration-300"
          >
            Resetear demo
          </button>
        </div>
      </nav>

      <div className="mx-auto max-w-3xl px-6 py-12">
        {days.map((day) => (
          <section key={day.label} className="mb-14">
            <h2 className="font-serif text-2xl font-light mb-6">
              {day.label}{" "}
              <span className="text-[#F0EBE1]/30 text-base">
                · {day.dayName}
              </span>
            </h2>

            {day.sessions.length === 0 ? (
              <p className="text-sm text-[#F0EBE1]/30 italic">
                Cerrado — sin clases.
              </p>
            ) : (
              <div className="space-y-4">
                {day.sessions.map((s) => {
                  const id = classId(day.date, s);
                  const attendees = getAttendees(id);
                  const capacity = CAPACITY[s.clase] ?? 12;
                  const message =
                    `🏋️ ${GYM_NAME} — ${s.clase} ${day.label.toLowerCase()} ${formatTime12(s.time)}\n` +
                    `Inscritos (${attendees.length}/${capacity}):\n` +
                    (attendees.length === 0
                      ? "— Sin reservas aún —"
                      : attendees.map((a, i) => `${i + 1}. ${a.name}`).join("\n")) +
                    `\n\n¡Nos vemos en clase! 🔥`;

                  return (
                    <div
                      key={id}
                      className="rounded-2xl bg-[#1A1816] border border-[#F0EBE1]/5 p-6"
                    >
                      <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
                        <div className="flex items-baseline gap-4">
                          <span className="font-mono text-sm text-[#C4622D]">
                            {formatTime12(s.time)}
                          </span>
                          <span className="font-medium">{s.clase}</span>
                          <span className={`text-xs ${
                            attendees.length >= capacity
                              ? "text-[#C4622D]"
                              : "text-[#F0EBE1]/40"
                          }`}>
                            {attendees.length}/{capacity}
                          </span>
                        </div>
                        <a
                          href={`https://wa.me/?text=${encodeURIComponent(message)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-5 py-2.5 bg-[#C4622D] text-[#F0EBE1] rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-300 hover:bg-[#D26F38] active:scale-[0.97]"
                        >
                          Enviar lista por WhatsApp
                        </a>
                      </div>

                      {attendees.length === 0 ? (
                        <p className="text-xs text-[#F0EBE1]/25 italic">
                          Sin reservas aún.
                        </p>
                      ) : (
                        <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1.5">
                          {attendees.map((a, i) => (
                            <li
                              key={`${a.name}-${a.at}`}
                              className="text-sm text-[#F0EBE1]/60 flex gap-3"
                            >
                              <span className="font-mono text-xs text-[#F0EBE1]/25 w-5 text-right shrink-0">
                                {i + 1}.
                              </span>
                              {a.name}
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        ))}

        <p className="text-xs text-[#F0EBE1]/25 leading-relaxed border-t border-[#F0EBE1]/5 pt-6">
          El botón abre WhatsApp con la lista completa ya escrita — solo eliges
          el grupo de la clase y la mandas. Un mensaje por clase, antes de cada
          sesión.
        </p>
      </div>
    </main>
  );
}