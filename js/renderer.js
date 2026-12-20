import {
  BOARD_BOTTOM,
  BOARD_LEFT,
  BOARD_RIGHT,
  BOARD_TOP,
  CELL_HEIGHT,
  CELL_WIDTH,
  COLOURS,
  MARGIN_X,
  MARGIN_Y,
  WINDOW_HEIGHT,
  WINDOW_WIDTH,
} from "./constants.js";

// Dibuja el juego en un <canvas>. Replica la disposición de graphics/inter_grafica.py.
// Los menús y la pantalla de fin de partida son HTML (ver index.html).
export class Renderer {
  constructor(canvas) {
    this.ctx = canvas.getContext("2d");
    canvas.width = WINDOW_WIDTH;
    canvas.height = WINDOW_HEIGHT;
  }

  draw(game) {
    const { ctx } = this;
    ctx.fillStyle = COLOURS.background;
    ctx.fillRect(0, 0, WINDOW_WIDTH, WINDOW_HEIGHT);

    this._text("CHASE", WINDOW_WIDTH / 2, MARGIN_Y / 2, { size: 20, bold: true });
    this._drawHud(game);
    this._drawBoard(game.rows, game.cols);
    this._drawObstacles(game.obstacles);
    this._drawRobots(game.robots);
    if (game.player) this._dot(game.player, COLOURS.player);
    this._drawLegend();
    if (game.paused) this._drawPause();
  }

  _drawHud(game) {
    this._text(`Nivel ${game.level}`, MARGIN_X + 20, 28, { size: 15, align: "left" });
    this._text(`Destruidos: ${game.robotsDestroyed}`, MARGIN_X + 20, 56, {
      size: 13,
      align: "left",
    });

    const right = WINDOW_WIDTH - MARGIN_X - 10;
    this._text(`JUGADOR: ${game.player ? 1 : 0}`, right, 22, {
      size: 12,
      align: "right",
      colour: COLOURS.player,
    });
    this._text(`ROBOTS: ${game.robots.length}`, right, 40, {
      size: 12,
      align: "right",
      colour: COLOURS.robot,
    });
    this._text(`OBSTACULOS: ${game.obstacles.length}`, right, 58, {
      size: 12,
      align: "right",
      colour: COLOURS.obstacle,
    });
  }

  _drawBoard(rows, cols) {
    const { ctx } = this;
    ctx.fillStyle = COLOURS.board;
    ctx.fillRect(BOARD_LEFT, BOARD_TOP, BOARD_RIGHT - BOARD_LEFT, BOARD_BOTTOM - BOARD_TOP);

    ctx.strokeStyle = COLOURS.boardLine;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 1; i < rows; i++) {
      const y = BOARD_TOP + CELL_HEIGHT * i;
      ctx.moveTo(BOARD_LEFT, y);
      ctx.lineTo(BOARD_RIGHT, y);
    }
    for (let i = 1; i < cols; i++) {
      const x = BOARD_LEFT + CELL_WIDTH * i;
      ctx.moveTo(x, BOARD_TOP);
      ctx.lineTo(x, BOARD_BOTTOM);
    }
    ctx.stroke();
  }

  _drawObstacles(cells) {
    const { ctx } = this;
    ctx.fillStyle = COLOURS.obstacle;
    for (const [x, y] of cells) {
      ctx.fillRect(
        BOARD_LEFT + CELL_WIDTH * x + 2,
        BOARD_TOP + CELL_HEIGHT * y + 2,
        CELL_WIDTH - 4,
        CELL_HEIGHT - 4
      );
    }
  }

  _drawRobots(cells) {
    for (const cell of cells) this._dot(cell, COLOURS.robot);
  }

  _dot([x, y], colour) {
    const { ctx } = this;
    const cx = BOARD_LEFT + CELL_WIDTH * (x + 0.5);
    const cy = BOARD_TOP + CELL_HEIGHT * (y + 0.5);
    const r = Math.min(CELL_WIDTH, CELL_HEIGHT) / 2 - 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = colour;
    ctx.fill();
    ctx.strokeStyle = COLOURS.cellBorder;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  _drawLegend() {
    this._text("W A S D · Q E Z C: mover (8 direcciones)", WINDOW_WIDTH / 2, BOARD_BOTTOM + 22, {
      size: 13,
    });
    this._text("Espacio: teletransportar · P: pausa · Esc: menú", WINDOW_WIDTH / 2, BOARD_BOTTOM + 46, {
      size: 13,
    });
  }

  _drawPause() {
    const { ctx } = this;
    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.fillRect(BOARD_LEFT, BOARD_TOP, BOARD_RIGHT - BOARD_LEFT, BOARD_BOTTOM - BOARD_TOP);
    this._text("PAUSA", WINDOW_WIDTH / 2, WINDOW_HEIGHT / 2, { size: 28, bold: true });
    this._text("Presioná cualquier tecla para seguir", WINDOW_WIDTH / 2, WINDOW_HEIGHT / 2 + 34, {
      size: 13,
    });
  }

  _text(text, x, y, { size = 12, colour = COLOURS.text, align = "center", bold = false } = {}) {
    const { ctx } = this;
    ctx.font = `${bold ? "bold " : ""}${size}px ui-monospace, Menlo, Consolas, monospace`;
    ctx.fillStyle = colour;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y);
  }
}
