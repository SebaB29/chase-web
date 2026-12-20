import {
  BOARD_COLUMNS,
  BOARD_ROWS,
  MOVES,
  ROBOT_TURN_TICKS,
  ROBOTS_START,
  ROBOTS_STEP,
  TELEPORT,
} from "./constants.js";

export const STATUS = {
  PLAYING: "playing",
  WON: "won",
  LOST: "lost",
};

const same = (a, b) => a[0] === b[0] && a[1] === b[1];
const key = ([x, y]) => `${x},${y}`;
const fromKey = (k) => k.split(",").map(Number);

// Cantidad de robots (y de obstáculos) de un nivel. Equivale a ENEMIGOS_INICIALES y SIGUIENTE_NIVEL del original.
export function robotsForLevel(level) {
  return ROBOTS_START + ROBOTS_STEP * (level - 1);
}

// Estado de un nivel. No sabe nada de la pantalla.
// Equivalente a src/chase.py y al ciclo de main.py.
export class Game {
  constructor({
    level = 1,
    carry = 0,
    rows = BOARD_ROWS,
    cols = BOARD_COLUMNS,
    random = Math.random,
  } = {}) {
    this.level = level;
    this.rows = rows;
    this.cols = cols;
    this.random = random;
    // Robots destruidos en toda la partida. Se arrastra de un nivel al siguiente.
    this.robotsDestroyed = carry;
    this.status = STATUS.PLAYING;
    this.paused = false;
    this.turnCounter = ROBOT_TURN_TICKS;
    this.player = null;
    this.robots = [];
    this.obstacles = [];
    this._placeLevel(robotsForLevel(level));
  }

  // Ubica jugador, robots y obstáculos en casillas distintas.
  _placeLevel(count) {
    const free = [];
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) free.push([x, y]);
    }
    const pick = () => free.splice(Math.floor(this.random() * free.length), 1)[0];

    this.player = pick();
    for (let i = 0; i < count && free.length > 0; i++) this.robots.push(pick());
    for (let i = 0; i < count && free.length > 0; i++) this.obstacles.push(pick());
  }

  inBounds([x, y]) {
    return x >= 0 && x < this.cols && y >= 0 && y < this.rows;
  }

  isObstacleAt(cell) {
    return this.obstacles.some((o) => same(o, cell));
  }

  // Libre = dentro del tablero y sin jugador, robot ni obstáculo.
  isFree(cell) {
    return (
      this.inBounds(cell) &&
      !same(cell, this.player) &&
      !this.robots.some((r) => same(r, cell)) &&
      !this.isObstacleAt(cell)
    );
  }

  pause() {
    if (this.status === STATUS.PLAYING) this.paused = true;
  }

  resume() {
    this.paused = false;
  }

  // Acción del jugador: una tecla de movimiento (W, A, S, D, Q, E, Z, C) o TELEPORT.
  act(action) {
    if (this.status !== STATUS.PLAYING || this.paused) return;
    if (action === TELEPORT) this._teleport();
    else if (action in MOVES) this._move(action);
  }

  _move(action) {
    const [dx, dy] = MOVES[action];
    const [x, y] = this.player;
    const target = [x + dx, y + dy];
    if (!this.inBounds(target)) return;

    if (this.isObstacleAt(target)) {
      // Empujar el obstáculo, solo si la casilla siguiente está libre.
      const beyond = [target[0] + dx, target[1] + dy];
      if (!this.isFree(beyond)) return;
      const obstacle = this.obstacles.find((o) => same(o, target));
      obstacle[0] = beyond[0];
      obstacle[1] = beyond[1];
    }

    this.player = target;
  }

  // Aparece en una casilla cualquiera sin obstáculo. Puede caer sobre un robot, y en ese caso muere.
  _teleport() {
    const candidates = [];
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        if (!this.isObstacleAt([x, y])) candidates.push([x, y]);
      }
    }
    if (candidates.length === 0) return;
    this.player = candidates[Math.floor(this.random() * candidates.length)];
  }

  // Avanza un frame del juego. Los robots solo se mueven cada ROBOT_TURN_TICKS frames.
  update() {
    if (this.status !== STATUS.PLAYING || this.paused) return this.status;

    this.turnCounter -= 1;
    if (this.turnCounter === 0) {
      this.turnCounter = ROBOT_TURN_TICKS;
      this._moveRobots();
    }

    this._resolveCollisions();
    if (this.status === STATUS.PLAYING && this.robots.length === 0) {
      this.status = STATUS.WON;
    }
    return this.status;
  }

  // Cada robot da un paso hacia el jugador en x y en y a la vez (puede ser diagonal).
  _moveRobots() {
    const [px, py] = this.player;
    this.robots = this.robots.map(([x, y]) => [
      x + Math.sign(px - x),
      y + Math.sign(py - y),
    ]);
  }

  _resolveCollisions() {
    if (this.robots.some((r) => same(r, this.player))) {
      this.status = STATUS.LOST;
      return;
    }

    // Robot contra obstáculo: el robot se destruye y el obstáculo queda.
    // Robots que chocan entre sí: se destruyen y la casilla queda como obstáculo nuevo.
    const obstacleKeys = new Set(this.obstacles.map(key));
    const counts = new Map();
    for (const r of this.robots) counts.set(key(r), (counts.get(key(r)) ?? 0) + 1);

    const doomed = new Set();
    const newObstacles = [];
    for (const [k, n] of counts) {
      if (obstacleKeys.has(k)) {
        doomed.add(k);
      } else if (n > 1) {
        doomed.add(k);
        newObstacles.push(fromKey(k));
      }
    }
    if (doomed.size === 0) return;

    const before = this.robots.length;
    this.robots = this.robots.filter((r) => !doomed.has(key(r)));
    this.robotsDestroyed += before - this.robots.length;
    this.obstacles.push(...newObstacles);
  }
}
