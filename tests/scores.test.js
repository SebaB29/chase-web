import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";

import { getLocalRecords, getBestRecord, saveLocalRecord } from "../js/scores.js";
import { TOP_SCORES, RECORDS_KEY } from "../js/constants.js";

// localStorage simulado para ejecutar en Node.
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};

beforeEach(() => store.clear());

test("sin partidas no hay mejor registro", () => {
  assert.deepEqual(getLocalRecords(), []);
  assert.equal(getBestRecord(), null);
});

test("el ranking se ordena de mayor a menor puntaje", () => {
  saveLocalRecord("ANA", 3, 1);
  saveLocalRecord("LUIS", 12, 2);
  saveLocalRecord("EVA", 7, 1);
  assert.deepEqual(
    getLocalRecords().map((r) => r.points),
    [12, 7, 3]
  );
});

test("el mejor registro histórico es el de mayor puntaje", () => {
  saveLocalRecord("ANA", 3, 1);
  saveLocalRecord("LUIS", 12, 2);
  assert.equal(getBestRecord().player, "LUIS");
  assert.equal(getBestRecord().points, 12);
});

test("solo se guardan los TOP_SCORES mejores", () => {
  for (let i = 1; i <= TOP_SCORES + 5; i++) saveLocalRecord("P", i, 1);
  const records = getLocalRecords();
  assert.equal(records.length, TOP_SCORES);
  assert.equal(records[0].points, TOP_SCORES + 5);
  assert.equal(records[records.length - 1].points, 6);
});

test("guarda el nivel alcanzado junto con el puntaje", () => {
  saveLocalRecord("ANA", 5, 3);
  assert.equal(getLocalRecords()[0].level, 3);
});

test("datos corruptos en localStorage no rompen el ranking", () => {
  store.set(RECORDS_KEY, "{no es json");
  assert.deepEqual(getLocalRecords(), []);
});
