"use client";

/* Sistema de reservas en modo demo.
   Guarda todo en localStorage del navegador — sin backend.
   Para producción se reemplaza por Firebase/Supabase sin tocar la UI. */

import { useEffect, useReducer } from "react";
import { SCHEDULE, classId } from "./gym";

export type Attendee = { name: string; at: number };
type Store = Record<string, Attendee[]>;

const KEY = "forja-reservas-v1";
const listeners = new Set<() => void>();
let store: Store | null = null;

/* Nombres de relleno para que la demo se vea viva */
const SEED_NAMES = [
  "María Fernanda", "Carlos R.", "Ana Sofía", "Luis Ángel", "Paola M.",
  "Jorge T.", "Daniela R.", "Ricardo V.", "Valeria G.", "Andrés C.",
  "Fernanda L.", "Miguel S.", "Camila O.", "Diego H.", "Regina P.",
];

function seed(): Store {
  const s: Store = {};
  const now = new Date();
  /* Llena parcialmente las clases de hoy y mañana */
  for (let offset = 0; offset <= 1; offset++) {
    const d = new Date(now);
    d.setDate(d.getDate() + offset);
    const sessions = SCHEDULE[d.getDay()] || [];
    sessions.forEach((session, i) => {
      /* Cantidades variadas: una clase casi llena para generar urgencia */
      const counts = [7, 11, 4, 9, 6, 3];
      const count = counts[i % counts.length];
      const shuffled = [...SEED_NAMES].sort(() => Math.random() - 0.5);
      s[classId(d, session)] = shuffled.slice(0, count).map((name, j) => ({
        name,
        at: Date.now() - (count - j) * 3600000,
      }));
    });
  }
  return s;
}

function load(): Store {
  if (store) return store;
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(KEY);
    store = raw ? (JSON.parse(raw) as Store) : seed();
    if (!raw) persist();
  } catch {
    store = seed();
  }
  return store!;
}

function persist() {
  if (typeof window === "undefined" || !store) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    /* sin espacio o modo privado: la demo sigue en memoria */
  }
}

function notify() {
  listeners.forEach((fn) => fn());
}

/* ===== API pública ===== */

export function getAttendees(id: string): Attendee[] {
  return load()[id] || [];
}

export function getCount(id: string): number {
  return getAttendees(id).length;
}

export function reserve(
  id: string,
  name: string,
  capacity: number
): { ok: true; position: number } | { ok: false; reason: string } {
  const s = load();
  const list = s[id] || [];
  if (list.length >= capacity) {
    return { ok: false, reason: "Clase llena" };
  }
  const clean = name.trim();
  if (clean.length < 2) {
    return { ok: false, reason: "Escribe tu nombre" };
  }
  s[id] = [...list, { name: clean, at: Date.now() }];
  persist();
  notify();
  return { ok: true, position: s[id].length };
}

export function resetDemo() {
  store = seed();
  persist();
  notify();
}

/* Hook: re-renderiza el componente cuando cambian las reservas */
export function useReservations() {
  const [, force] = useReducer((x: number) => x + 1, 0);
  useEffect(() => {
    load();
    force();
    listeners.add(force);
    return () => {
      listeners.delete(force);
    };
  }, []);
}