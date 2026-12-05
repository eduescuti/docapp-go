import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";

import type { Medico, TipoInstitucion } from "@/domain";
import type { ThemeMapa } from "@/theme";

// ---------- Fechas ----------

/** "2026-08-24" -> "Lun 24 Ago" */
export function formatFechaCorta(fechaIso: string): string {
  return capitalizar(format(parseISO(fechaIso), "EEE dd MMM", { locale: es }));
}

/** "2026-08-24" -> "24 de agosto de 2026" */
export function formatFechaLarga(fechaIso: string): string {
  return format(parseISO(fechaIso), "dd 'de' MMMM 'de' yyyy", { locale: es });
}

/** "2026-10-03T14:30" -> "03/10/2026 14:30" */
export function formatFechaHora(fechaHoraIso: string): string {
  return format(parseISO(fechaHoraIso), "dd/MM/yyyy HH:mm");
}

// ---------- Hora de Argentina ----------

/**
 * Zona horaria de las fechas y horas de negocio (turnos, recetas, órdenes, avisos): Argentina, UTC−3 todo el año (sin
 * horario de verano desde 2009). Es la misma constante y son las mismas funciones que en el backend
 * (`backend/src/utils/tiempo.ts`): la app no usa la zona del teléfono para decidir qué es "hoy".
 */
export const ZONA_HORARIA = "-03:00";

const DESFASE_MS = Date.parse("1970-01-01T00:00:00Z") - Date.parse(`1970-01-01T00:00:00${ZONA_HORARIA}`);
const MS_DIA = 24 * 60 * 60 * 1000;

/** La fecha de hoy en Argentina: "2026-12-05". */
export const hoyArgentina = (): string => new Date(Date.now() + DESFASE_MS).toISOString().slice(0, 10);

/** "yyyy-MM-dd" corrido esa cantidad de días (hacia atrás si es negativa). */
export const sumarDias = (fecha: string, dias: number): string =>
  new Date(Date.parse(`${fecha}T12:00:00Z`) + dias * MS_DIA).toISOString().slice(0, 10);

/** Minutos que faltan desde ahora hasta esa fecha y hora argentinas (negativo si ya pasó). */
export function minutosHasta(fecha: string, hora: string): number {
  return (Date.parse(`${fecha}T${hora}:00${ZONA_HORARIA}`) - Date.now()) / 60000;
}

/** 0 = domingo … 6 = sábado, del día "yyyy-MM-dd". */
export const diaDeLaSemana = (fecha: string): number => new Date(`${fecha}T12:00:00Z`).getUTCDay();

/** El momento de una fecha con hora argentina como la manda la API ("2026-12-05T14:30"). */
export const instanteArgentina = (fechaHora: string): Date => new Date(`${fechaHora}:00${ZONA_HORARIA}`);

// ---------- Texto ----------

/** Sin tildes ni mayúsculas, para buscar sin importar cómo se escribió: "cardiologia" encuentra "Cardiología". */
export function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function capitalizar(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// ---------- Nombres ----------

export function iniciales(nombre: string, apellido: string): string {
  return `${nombre.charAt(0)}${apellido.charAt(0)}`.toUpperCase();
}

/** "Dr." o "Dra." según el género del profesional. */
export function tituloMedico(medico: Pick<Medico, "genero">): string {
  return medico.genero === "femenino" ? "Dra." : "Dr.";
}

/** "Dra. Elena Ruiz" */
export function nombreConTitulo(medico: Pick<Medico, "genero" | "nombre" | "apellido">): string {
  return `${tituloMedico(medico)} ${medico.nombre} ${medico.apellido}`;
}

// ---------- Distancia ----------

/** "a 850 m" / "a 1,2 km" */
export function formatDistancia(km: number): string {
  if (km < 1) return `a ${Math.round((km * 1000) / 10) * 10} m`;
  return `a ${km.toFixed(1).replace(".", ",")} km`;
}

// ---------- Tipos de institución ----------

export const ETIQUETA_TIPO: Record<TipoInstitucion, string> = {
  hospital: "Hospital",
  clinica: "Clínica",
  centro_medico: "Centro médico",
  laboratorio: "Laboratorio",
};

/** Plural para los filtros del mapa. */
export const ETIQUETA_TIPO_PLURAL: Record<TipoInstitucion, string> = {
  hospital: "Hospitales",
  clinica: "Clínicas",
  centro_medico: "Centros médicos",
  laboratorio: "Laboratorios",
};

/** Color del marcador de cada tipo, tomado del tema (el mismo que usa el mapa). */
export function colorTipo(mapa: ThemeMapa, tipo: TipoInstitucion): string {
  if (tipo === "centro_medico") return mapa.centroMedico;
  return mapa[tipo];
}
