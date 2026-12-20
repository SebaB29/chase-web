# 🏃 Chase Web

Versión web de **Chase**, un juego de estrategia por laberintos: tenés que escapar de los robots haciendo que choquen entre ellos o contra obstáculos. Portado desde la versión en Python (gamelib) a JavaScript y HTML5 Canvas. Sin dependencias ni proceso de build: son archivos estáticos que se pueden abrir directamente o desplegar en GitHub Pages.

## 🧩 Reglas

- **Jugador (verde):** te movés en 8 direcciones. Si te movés contra un obstáculo lo empujás una casilla, siempre que la casilla siguiente esté libre.
- **Robots (plateados):** en cada turno dan un paso hacia vos, en x y en y a la vez (pueden moverse en diagonal).
- **Obstáculos (amarillos):** un robot que pisa uno se destruye, y el obstáculo queda en su lugar. Dos robots que chocan entre sí también se destruyen, y la casilla queda como obstáculo nuevo.
- **Perdés** si un robot llega a tu casilla.
- **Ganás el nivel** cuando no quedan robots. El nivel siguiente tiene 5 robots más que el anterior (5, 10, 15…), y los robots destruidos se mantienen.
- **Teletransporte (Espacio):** aparecés en una casilla al azar sin obstáculo. Podés caer sobre un robot, y en ese caso morís.

## 🎮 Controles

| Tecla         | Acción                              |
|---------------|-------------------------------------|
| W / A / S / D | Mover arriba / izquierda / abajo / derecha |
| Q / E / Z / C | Mover en diagonal (arriba-izq. / arriba-der. / abajo-izq. / abajo-der.) |
| Espacio       | Teletransportar                     |
| P             | Pausa. Cualquier tecla reanuda      |
| Esc           | Salir al menú (sin guardar)         |

## 🏆 Puntaje

El puntaje es la cantidad de **robots destruidos** en toda la partida. Al perder, la partida se puede guardar con un nombre (máx. 5 caracteres) en el ranking local del navegador, que guarda los 10 mejores con el nivel alcanzado. El mejor puntaje histórico se muestra en el menú y en el panel lateral.

## 📁 Estructura

```text
chase-web/
├── index.html          # Página principal
├── css/style.css       # Estilos
├── js/
│   ├── app.js          # Arranque
│   ├── main.js         # Pantallas, ciclo de juego y entrada
│   ├── game.js         # Reglas y estado de un nivel (sin DOM)
│   ├── renderer.js     # Dibujo del tablero en canvas
│   ├── scores.js       # Ranking local (localStorage)
│   └── constants.js    # Constantes (tablero, velocidad, colores, teclas)
└── tests/
    ├── game.test.js    # Pruebas de las reglas
    └── scores.test.js  # Pruebas del ranking
```

## 🚀 Puesta en marcha

Requisitos: un navegador moderno. Para las pruebas, Node.js 18 o superior.

```bash
npm start            # http://localhost:8000
npm test
```

## 🌐 Despliegue en GitHub Pages

1. En el repositorio, ir a **Settings → Pages**.
2. En **Build and deployment → Source**, elegir **Deploy from a branch**.
3. Elegir la rama **main** y la carpeta **/ (root)**, y guardar.

Cada push a `main` actualiza el sitio.

## 🛠️ Tecnologías

- HTML5 Canvas y JavaScript con módulos ES (sin frameworks)
- `node:test` para las pruebas unitarias

## 📄 Licencia

MIT.
