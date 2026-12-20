// Constantes del juego. Equivalentes a src/constantes.py e graphics/inter_grafica.py del proyecto original.

export const BOARD_ROWS = 30;
export const BOARD_COLUMNS = 30;

export const WINDOW_WIDTH = 600;
export const WINDOW_HEIGHT = 600;
export const MARGIN_X = 10;
export const MARGIN_Y = 80;

export const BOARD_LEFT = MARGIN_X;
export const BOARD_TOP = MARGIN_Y;
export const BOARD_RIGHT = WINDOW_WIDTH - MARGIN_X;
export const BOARD_BOTTOM = WINDOW_HEIGHT - MARGIN_Y;

// Tamaño de cada casilla (no es cuadrada, igual que en el original).
export const CELL_WIDTH = (BOARD_RIGHT - BOARD_LEFT) / BOARD_COLUMNS;
export const CELL_HEIGHT = (BOARD_BOTTOM - BOARD_TOP) / BOARD_ROWS;

// El nivel n tiene ROBOTS_START + ROBOTS_STEP * (n - 1) robots, y otros tantos obstáculos.
export const ROBOTS_START = 5;
export const ROBOTS_STEP = 5;

// El juego corre a GAME_FPS frames por segundo. Los robots dan un paso cada ROBOT_TURN_TICKS frames.
export const GAME_FPS = 30;
export const ROBOT_TURN_TICKS = 20;

// Movimientos: tecla -> desplazamiento [dx, dy].
export const MOVES = {
  W: [0, -1],
  A: [-1, 0],
  D: [1, 0],
  S: [0, 1],
  Q: [-1, -1],
  E: [1, -1],
  Z: [-1, 1],
  C: [1, 1],
};

export const TELEPORT = "TELEPORT";

export const COLOURS = {
  background: "#000000",
  board: "#474E4B",
  boardLine: "#000000",
  cellBorder: "#202020",
  player: "#00FF00",
  robot: "#C0C0C0",
  obstacle: "#FFFF00",
  text: "#FFFFFF",
};

// Ranking local (localStorage). Prefijo "chase." para no colisionar con otros juegos del portal.
export const MAX_NAME_LENGTH = 5;
export const TOP_SCORES = 10;
export const RECORDS_KEY = "chase.localRecords";
export const GAME_VERSION = "1.0.0";
