import { test } from "node:test";
import assert from "node:assert/strict";

import { Game, STATUS, robotsForLevel } from "../js/game.js";
import { ROBOT_TURN_TICKS, TELEPORT } from "../js/constants.js";

const first = () => 0;

// Juego con entidades puestas a mano, para probar una situación concreta.
function setup({ player, robots = [], obstacles = [], rows = 10, cols = 10 }) {
  const game = new Game({ level: 1, rows, cols, random: first });
  Object.assign(game, { player, robots, obstacles });
  return game;
}

function advance(game, ticks) {
  for (let i = 0; i < ticks; i++) game.update();
  return game.status;
}

test("el nivel n tiene 5n robots y 5n obstáculos", () => {
  assert.equal(robotsForLevel(1), 5);
  assert.equal(robotsForLevel(2), 10);
  assert.equal(robotsForLevel(3), 15);

  const game = new Game({ level: 3 });
  assert.equal(game.robots.length, 15);
  assert.equal(game.obstacles.length, 15);
});

test("jugador, robots y obstáculos ocupan casillas distintas", () => {
  const game = new Game({ level: 4 });
  const keys = [game.player, ...game.robots, ...game.obstacles].map(([x, y]) => `${x},${y}`);
  assert.equal(new Set(keys).size, keys.length);
});

test("las ocho teclas mueven al jugador en su dirección", () => {
  const expected = {
    W: [5, 4],
    A: [4, 5],
    D: [6, 5],
    S: [5, 6],
    Q: [4, 4],
    E: [6, 4],
    Z: [4, 6],
    C: [6, 6],
  };
  for (const [key, cell] of Object.entries(expected)) {
    const game = setup({ player: [5, 5] });
    game.act(key);
    assert.deepEqual(game.player, cell, key);
  }
});

test("el jugador no sale del tablero", () => {
  const game = setup({ player: [0, 0] });
  game.act("W");
  game.act("A");
  assert.deepEqual(game.player, [0, 0]);
});

test("empujar un obstáculo lo corre una casilla", () => {
  const game = setup({ player: [5, 5], obstacles: [[6, 5]] });
  game.act("D");
  assert.deepEqual(game.player, [6, 5]);
  assert.deepEqual(game.obstacles, [[7, 5]]);
});

test("no se puede empujar un obstáculo contra un robot, otro obstáculo o el borde", () => {
  const withRobot = setup({ player: [5, 5], obstacles: [[6, 5]], robots: [[7, 5]] });
  withRobot.act("D");
  assert.deepEqual(withRobot.player, [5, 5]);
  assert.deepEqual(withRobot.obstacles, [[6, 5]]);

  const withObstacle = setup({ player: [5, 5], obstacles: [[6, 5], [7, 5]] });
  withObstacle.act("D");
  assert.deepEqual(withObstacle.player, [5, 5]);

  const atWall = setup({ player: [8, 5], obstacles: [[9, 5]], cols: 10 });
  atWall.act("D");
  assert.deepEqual(atWall.player, [8, 5]);
  assert.deepEqual(atWall.obstacles, [[9, 5]]);
});

test("los robots dan un paso cada ROBOT_TURN_TICKS frames, en diagonal si hace falta", () => {
  const game = setup({ player: [9, 9], robots: [[0, 0]] });
  advance(game, ROBOT_TURN_TICKS - 1);
  assert.deepEqual(game.robots, [[0, 0]]);
  advance(game, 1);
  assert.deepEqual(game.robots, [[1, 1]]);
});

test("un robot que llega a la casilla del jugador lo mata", () => {
  const game = setup({ player: [2, 2], robots: [[1, 2]] });
  game.turnCounter = 1;
  assert.equal(advance(game, 1), STATUS.LOST);
});

test("un robot que pisa un obstáculo se destruye y el obstáculo queda", () => {
  const game = setup({ player: [9, 9], robots: [[1, 1], [0, 9]], obstacles: [[2, 2]] });
  game.turnCounter = 1;
  game.update();
  assert.equal(game.robotsDestroyed, 1);
  assert.deepEqual(game.robots, [[1, 9]]);
  assert.deepEqual(game.obstacles, [[2, 2]]);
  assert.equal(game.status, STATUS.PLAYING);
});

test("dos robots que chocan entre sí se destruyen y dejan un obstáculo", () => {
  // Ambos robots van hacia (1,1): (0,0) avanza a (1,1) y (2,0) avanza a (1,1).
  const game = setup({ player: [1, 9], robots: [[0, 0], [2, 0], [5, 5]] });
  game.turnCounter = 1;
  game.update();
  assert.equal(game.robotsDestroyed, 2);
  assert.deepEqual(game.robots, [[4, 6]]);
  assert.deepEqual(game.obstacles, [[1, 1]]);
});

test("destruir todos los robots gana el nivel", () => {
  const game = setup({ player: [9, 9], robots: [[1, 1]], obstacles: [[2, 2]] });
  game.turnCounter = 1;
  assert.equal(game.update(), STATUS.WON);
});

test("los robots destruidos se mantienen al pasar de nivel", () => {
  const game = new Game({ level: 2, carry: 7 });
  assert.equal(game.robotsDestroyed, 7);
  assert.equal(game.robots.length, 10);
});

test("el teletransporte nunca cae sobre un obstáculo", () => {
  const obstacles = [];
  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 3; x++) {
      if (!(x === 1 && y === 2) && !(x === 2 && y === 2)) obstacles.push([x, y]);
    }
  }
  for (const r of [0, 0.5, 0.99]) {
    const game = setup({
      player: [2, 2],
      obstacles: obstacles.map((c) => [...c]),
      rows: 3,
      cols: 3,
    });
    game.random = () => r;
    game.act(TELEPORT);
    assert.equal(game.isObstacleAt(game.player), false);
    assert.ok([[1, 2], [2, 2]].some((c) => c[0] === game.player[0] && c[1] === game.player[1]));
  }
});

test("en pausa no se mueve nada y cualquier tecla reanuda sin ejecutar su acción", () => {
  const game = setup({ player: [5, 5], robots: [[0, 0]] });
  game.pause();
  game.act("D");
  assert.deepEqual(game.player, [5, 5]);
  advance(game, ROBOT_TURN_TICKS * 2);
  assert.deepEqual(game.robots, [[0, 0]]);

  game.resume();
  game.act("D");
  assert.deepEqual(game.player, [6, 5]);
});
