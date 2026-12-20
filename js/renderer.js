import {
  BOARD_BOTTOM,
  BOARD_LEFT,
  BOARD_RIGHT,
  BOARD_TOP,
  CELL_HEIGHT,
  CELL_WIDTH,
  MARGIN_X,
  MARGIN_Y,
  WINDOW_HEIGHT,
  WINDOW_WIDTH,
} from "./constants.js";

export class Renderer {
  constructor(canvas) {
    this.ctx = canvas.getContext("2d");
    canvas.width = WINDOW_WIDTH;
    canvas.height = WINDOW_HEIGHT;
  }

  draw(game) {
    const { ctx } = this;
    ctx.clearRect(0, 0, WINDOW_WIDTH, WINDOW_HEIGHT);

    this._drawBackdrop();
    this._drawHud(game);
    this._drawBoard(game.rows, game.cols);
    this._drawObstacles(game.obstacles);
    this._drawRobots(game.robots);
    if (game.player) this._drawPlayer(game.player);
    this._drawLegend();
    if (game.paused) this._drawPause();
  }

  _drawBackdrop() {
    const { ctx } = this;
    const grad = ctx.createLinearGradient(0, 0, 0, WINDOW_HEIGHT);
    grad.addColorStop(0, "#090f1d");
    grad.addColorStop(1, "#050810");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WINDOW_WIDTH, WINDOW_HEIGHT);
  }

  _drawHud(game) {
    this._text("CHASE", WINDOW_WIDTH / 2, MARGIN_Y / 2 - 4, {
      size: 20,
      bold: true,
      colour: "#38bdf8",
    });

    this._text(`NIVEL ${game.level}`, MARGIN_X + 12, 26, {
      size: 13,
      align: "left",
      bold: true,
      colour: "#bae6fd",
    });
    this._text(`DESTRUIDOS: ${game.robotsDestroyed}`, MARGIN_X + 12, 52, {
      size: 12,
      align: "left",
      colour: "#fbbf24",
    });

    const right = WINDOW_WIDTH - MARGIN_X - 12;
    this._text(`JUGADOR: ${game.player ? 1 : 0}`, right, 22, {
      size: 11,
      align: "right",
      bold: true,
      colour: "#22d3ee",
    });
    this._text(`ROBOTS: ${game.robots.length}`, right, 40, {
      size: 11,
      align: "right",
      bold: true,
      colour: "#f87171",
    });
    this._text(`OBSTÁCULOS: ${game.obstacles.length}`, right, 58, {
      size: 11,
      align: "right",
      bold: true,
      colour: "#fbbf24",
    });
  }

  _drawBoard(rows, cols) {
    const { ctx } = this;
    const w = BOARD_RIGHT - BOARD_LEFT;
    const h = BOARD_BOTTOM - BOARD_TOP;

    ctx.save();
    this._roundRect(BOARD_LEFT, BOARD_TOP, w, h, 8);
    ctx.clip();

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#0c1424" : "#101a2e";
        ctx.fillRect(
          BOARD_LEFT + CELL_WIDTH * x,
          BOARD_TOP + CELL_HEIGHT * y,
          CELL_WIDTH + 0.5,
          CELL_HEIGHT + 0.5
        );
      }
    }

    ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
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
    ctx.restore();

    ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
    ctx.lineWidth = 2;
    this._roundRect(BOARD_LEFT, BOARD_TOP, w, h, 8);
    ctx.stroke();
  }

  _drawObstacles(cells) {
    const { ctx } = this;
    for (const [x, y] of cells) {
      const px = BOARD_LEFT + CELL_WIDTH * x + 1.5;
      const py = BOARD_TOP + CELL_HEIGHT * y + 1.5;
      const w = CELL_WIDTH - 3;
      const h = CELL_HEIGHT - 3;

      const grad = ctx.createLinearGradient(px, py, px, py + h);
      grad.addColorStop(0, "#f59e0b");
      grad.addColorStop(1, "#92400e");

      ctx.fillStyle = grad;
      this._roundRect(px, py, w, h, 3);
      ctx.fill();

      // Franja diagonal de barrera industrial
      ctx.save();
      this._roundRect(px, py, w, h, 3);
      ctx.clip();
      ctx.strokeStyle = "rgba(15, 23, 42, 0.55)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(px - 2, py + h);
      ctx.lineTo(px + w + 2, py);
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = "rgba(253, 224, 71, 0.55)";
      ctx.lineWidth = 0.8;
      this._roundRect(px, py, w, h, 3);
      ctx.stroke();
    }
  }

  _drawRobots(cells) {
    const { ctx } = this;
    for (const [x, y] of cells) {
      const cx = BOARD_LEFT + CELL_WIDTH * (x + 0.5);
      const cy = BOARD_TOP + CELL_HEIGHT * (y + 0.5);
      const w = CELL_WIDTH * 0.76;
      const h = CELL_HEIGHT * 0.68;

      ctx.save();
      ctx.shadowColor = "rgba(248, 113, 113, 0.35)";
      ctx.shadowBlur = 6;

      // Antena
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 0.45);
      ctx.lineTo(cx, cy - h * 0.78);
      ctx.stroke();

      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(cx, cy - h * 0.82, 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Cabeza metálica
      const grad = ctx.createLinearGradient(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2);
      grad.addColorStop(0, "#e2e8f0");
      grad.addColorStop(1, "#64748b");
      ctx.fillStyle = grad;
      this._roundRect(cx - w / 2, cy - h * 0.38, w, h * 0.86, 3.5);
      ctx.fill();
      ctx.restore();

      // Ojos rojos
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(cx - w * 0.36, cy - h * 0.14, w * 0.72, h * 0.32);

      ctx.fillStyle = "#f87171";
      ctx.beginPath();
      ctx.arc(cx - w * 0.16, cy + h * 0.02, 1.6, 0, Math.PI * 2);
      ctx.arc(cx + w * 0.16, cy + h * 0.02, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawPlayer([x, y]) {
    const { ctx } = this;
    const cx = BOARD_LEFT + CELL_WIDTH * (x + 0.5);
    const cy = BOARD_TOP + CELL_HEIGHT * (y + 0.5);
    const r = Math.min(CELL_WIDTH, CELL_HEIGHT) * 0.44;

    ctx.save();
    ctx.shadowColor = "rgba(34, 211, 238, 0.8)";
    ctx.shadowBlur = 12;

    const grad = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.1, cx, cy, r);
    grad.addColorStop(0, "#cffafe");
    grad.addColorStop(0.55, "#22d3ee");
    grad.addColorStop(1, "#0284c7");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Visor / anillo interno
    ctx.strokeStyle = "#ecfeff";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.52, 0, Math.PI * 2);
    ctx.stroke();
  }

  _drawLegend() {
    this._text("W A S D · Q E Z C: mover (8 direcciones)", WINDOW_WIDTH / 2, BOARD_BOTTOM + 22, {
      size: 12,
      colour: "#94a3b8",
    });
    this._text("Espacio: teletransportar · P: pausa · Esc: menú", WINDOW_WIDTH / 2, BOARD_BOTTOM + 46, {
      size: 12,
      colour: "#94a3b8",
    });
  }

  _drawPause() {
    const { ctx } = this;
    ctx.fillStyle = "rgba(5, 9, 18, 0.7)";
    ctx.fillRect(BOARD_LEFT, BOARD_TOP, BOARD_RIGHT - BOARD_LEFT, BOARD_BOTTOM - BOARD_TOP);
    this._text("PAUSA", WINDOW_WIDTH / 2, WINDOW_HEIGHT / 2, {
      size: 28,
      bold: true,
      colour: "#fbbf24",
    });
    this._text("Presioná cualquier tecla para seguir", WINDOW_WIDTH / 2, WINDOW_HEIGHT / 2 + 34, {
      size: 13,
      colour: "#e2e8f0",
    });
  }

  _roundRect(x, y, w, h, r) {
    const { ctx } = this;
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  _text(text, x, y, { size = 12, colour = "#f8fafc", align = "center", bold = false } = {}) {
    const { ctx } = this;
    ctx.font = `${bold ? "bold " : ""}${size}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
    ctx.fillStyle = colour;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y);
  }
}
