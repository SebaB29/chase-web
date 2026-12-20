# 🤖 Chase Web

Versión web de **Chase**, un juego de estrategia y escape por laberintos migrado desde su edición de escritorio en Python (`gamelib`) hacia **HTML5 Canvas** y **JavaScript con módulos ES**, sin dependencias ni paso de *build*. Se ejecuta 100 % en el navegador y está pensada para desplegarse como sitio estático en **GitHub Pages** e integrarse al portal de juegos de `SebaB29`.

🌐 **Demo en vivo:** https://sebab29.github.io/chase-web/  

---

## ✨ Características

- **Niveles progresivos:** cada nivel suma 5 robots y 5 obstáculos más que el anterior (5, 10, 15…), conservando el total de robots destruidos a lo largo de la partida.
- **Estética de gabinete arcade (Ciber-Lab):** marco con marquesina, fondo temático difuminado de robots/obstáculos, placas laterales y *canvas* con drones metálicos de ojos rojos, obstáculos industriales de advertencia y jugador con halo cian.
- **Movimiento en 8 direcciones y empuje:** desplazate en ortogonal o diagonal y empujá obstáculos una casilla si el espacio siguiente está libre.
- **Colisiones tácticas:** un robot que pisa un obstáculo se destruye (el obstáculo permanece) y dos robots que chocan entre sí se destruyen dejando un nuevo obstáculo.
- **Teletransporte de emergencia:** saltá a una casilla aleatoria sin obstáculo (con riesgo de caer sobre un robot).
- **Ranking local persistente:** top 10 en `localStorage` (`chase.localRecords`) con nombre (máx. 5 caracteres), nivel alcanzado y mejor puntaje histórico visible en el menú y en el panel lateral.
- **Lógica desacoplada del DOM:** las reglas del nivel (`js/game.js`) son independientes de la interfaz y verificables con pruebas unitarias.

---

## 🏆 Reglas y puntaje

El puntaje es la cantidad de **robots destruidos** en toda la partida. Perdés si un robot alcanza tu casilla y ganás el nivel cuando no quedan robots activos. Al terminar la partida (**GAME OVER**), podés guardar tu récord con un nombre de hasta 5 caracteres o volver a empezar.

---

## 🎮 Controles

| Tecla / Control | Acción |
|---|---|
| `W` / `A` / `S` / `D` | Mover arriba / izquierda / abajo / derecha |
| `Q` / `E` / `Z` / `C` | Mover en diagonal (arriba-izq. / arriba-der. / abajo-izq. / abajo-der.) |
| `Espacio` | Teletransportarse a una casilla sin obstáculo |
| `P` | Pausar (cualquier tecla reanuda sin ejecutar su acción) |
| `Esc` | Salir al menú (sin guardar partida) |

---

## 📁 Estructura del proyecto

```text
chase-web/
├── index.html          # Gabinete arcade, overlays y estructura del DOM
├── css/
│   └── style.css       # Estilos del gabinete, fondo difuminado y placas
├── js/
│   ├── app.js          # Punto de entrada que monta la aplicación
│   ├── main.js         # Pantallas, ciclo de juego, niveles y teclado
│   ├── game.js         # Estado y reglas de un nivel (sin DOM)
│   ├── renderer.js     # Renderizado del tablero, entidades, HUD y pausa
│   ├── scores.js       # Lectura, ordenamiento y guardado en localStorage
│   └── constants.js    # Tablero, velocidad, colores, teclas y storage
├── tests/
│   ├── game.test.js    # Pruebas de reglas, empuje, colisiones y pausa
│   └── scores.test.js  # Pruebas del ranking y resiliencia ante JSON corrupto
└── README.md           # Documentación del repositorio
```

---

## 🚀 Puesta en marcha y pruebas

| Requisito | Uso |
|---|---|
| Navegador moderno | Ejecutar el juego en local o desde GitHub Pages |
| Node.js 18+ | Ejecutar la suite de pruebas unitarias (`node:test`) |

```bash
# Levantar servidor estático local (http://localhost:8000)
npm start

# Ejecutar pruebas unitarias
npm test
```

> ℹ️ **Nota de arquitectura:** este repositorio contiene exclusivamente la versión web independiente (sin monorepo ni backend). Los puntajes son locales por navegador; si en el futuro se agrega un *ranking* global, convendrá sumarlo mediante una API/servicio externo con respaldo en `localStorage`.

---

## 📄 Licencia

MIT.
