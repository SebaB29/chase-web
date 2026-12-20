import { GAME_VERSION, RECORDS_KEY, TOP_SCORES } from "./constants.js";

const read = () => {
  try {
    const value = JSON.parse(localStorage.getItem(RECORDS_KEY));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

const write = (value) => {
  try {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(value));
    return true;
  } catch {
    // Storage lleno o bloqueado (modo privado, cookies deshabilitadas)
    return false;
  }
};

// Ranking ordenado de mayor a menor puntaje (máximo TOP_SCORES entradas).
export function getLocalRecords() {
  return read();
}

// Mejor registro histórico, o null si todavía no hay partidas guardadas.
export function getBestRecord() {
  const records = getLocalRecords();
  if (records.length === 0) return null;
  return records.reduce((best, r) => (r.points > best.points ? r : best), records[0]);
}

/**
 * Guarda una partida en el ranking local. Síncrono y sin red.
 * Devuelve true si quedó guardada, false si el navegador no permitió escribir.
 */
export function saveLocalRecord(player, points, level) {
  const entry = {
    player,
    points,
    level,
    game_version: GAME_VERSION,
    played_at: new Date().toISOString(),
  };
  const records = [...getLocalRecords(), entry]
    .sort((a, b) => b.points - a.points)
    .slice(0, TOP_SCORES);
  return write(records);
}
