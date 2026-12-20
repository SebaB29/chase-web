import { GAME_FPS, MAX_NAME_LENGTH, MOVES, TELEPORT } from "./constants.js";
import { Game, STATUS } from "./game.js";
import { Renderer } from "./renderer.js";
import { getBestRecord, getLocalRecords, saveLocalRecord } from "./scores.js";

const $ = (id) => document.getElementById(id);

const OVERLAYS = ["menu", "scores", "gameover"];

// Punto de entrada: pantallas (menú, puntajes, partida, fin), niveles y entrada del usuario.
// Pantallas: "menu" | "scores" | "playing" | "over"
export function startApp(canvas) {
  const renderer = new Renderer(canvas);
  let screen = "menu";
  let game = null;
  let timer = null;
  // Teclas pulsadas desde el último frame. Se aplican al comienzo del siguiente.
  let pendingActions = [];

  // Muestra solo el overlay indicado. Con null, oculta todos (partida en curso).
  function showOverlay(id) {
    for (const o of OVERLAYS) $(o).classList.toggle("hidden", o !== id);
  }

  function renderList(ol, rows) {
    ol.replaceChildren(
      ...rows.map(({ player, points, level }) => {
        const li = document.createElement("li");
        const name = document.createElement("span");
        const lvl = document.createElement("span");
        const pts = document.createElement("span");
        name.textContent = player;
        lvl.textContent = `Nivel ${level}`;
        lvl.className = "lvl";
        pts.textContent = points;
        pts.className = "pts";
        li.append(name, lvl, pts);
        return li;
      })
    );
  }

  function renderRanking() {
    const best = getBestRecord();
    $("best-score").textContent = best ? `${best.points} (${best.player})` : "0";
    $("menu-best").textContent = best ? best.points : "0";
    renderList($("local-list"), getLocalRecords());
  }

  function renderScores() {
    const records = getLocalRecords();
    renderList($("scores-list"), records);
    $("scores-empty").classList.toggle("hidden", records.length > 0);
  }

  function showMenu() {
    clearInterval(timer);
    game = null;
    screen = "menu";
    renderRanking();
    renderer.draw(new Game());
    showOverlay("menu");
  }

  function showScores() {
    screen = "scores";
    renderScores();
    showOverlay("scores");
  }

  function startGame() {
    clearInterval(timer);
    game = new Game({ level: 1 });
    pendingActions = [];
    screen = "playing";
    showOverlay(null);
    renderer.draw(game);
    timer = setInterval(tick, 1000 / GAME_FPS);
  }

  // Un frame: aplica las teclas pedidas, avanza el juego y dibuja.
  function tick() {
    for (const action of pendingActions) game.act(action);
    pendingActions = [];

    const status = game.update();
    if (status === STATUS.WON) {
      // Pasa al siguiente nivel conservando los robots destruidos.
      game = new Game({ level: game.level + 1, carry: game.robotsDestroyed });
    } else if (status === STATUS.LOST) {
      renderer.draw(game);
      endGame();
      return;
    }

    renderer.draw(game);
  }

  function endGame() {
    clearInterval(timer);
    screen = "over";
    $("final-points").textContent = game.robotsDestroyed;
    $("final-level").textContent = game.level;
    $("name-form").classList.remove("hidden");
    $("save-status").textContent = "";
    $("player-name").value = "";
    showOverlay("gameover");
    $("player-name").focus();
  }

  $("name-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const name = $("player-name").value.trim();

    if (name.length < 1 || name.length > MAX_NAME_LENGTH) {
      $("save-status").textContent = `El nombre debe tener entre 1 y ${MAX_NAME_LENGTH} caracteres.`;
      return;
    }

    const saved = saveLocalRecord(name, game.robotsDestroyed, game.level);
    $("name-form").classList.add("hidden");
    $("save-status").textContent = saved
      ? "Puntaje guardado."
      : "No se pudo guardar en este navegador (almacenamiento bloqueado).";
    renderRanking();
  });

  $("play").addEventListener("click", startGame);
  $("show-scores").addEventListener("click", showScores);
  $("back-menu").addEventListener("click", showMenu);
  $("restart").addEventListener("click", startGame);
  $("to-menu").addEventListener("click", showMenu);

  window.addEventListener("keydown", (event) => {
    if (event.target.tagName === "INPUT") return;

    if (screen === "scores") {
      if (event.key === "Escape") showMenu();
      return;
    }
    if (screen !== "playing") return;

    // Esc abandona la partida sin guardar.
    if (event.key === "Escape") {
      showMenu();
      return;
    }

    // En pausa, cualquier tecla reanuda y esa tecla no hace nada más (como gamelib.wait del original).
    if (game.paused) {
      event.preventDefault();
      game.resume();
      return;
    }

    if (event.code === "Space") {
      event.preventDefault();
      if (!event.repeat) pendingActions.push(TELEPORT);
      return;
    }

    const letter = event.key.toUpperCase();
    if (letter === "P") {
      if (!event.repeat) game.pause();
      return;
    }
    if (letter in MOVES) pendingActions.push(letter);
  });

  showMenu();
}
