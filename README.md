# Desafío Cálculo Mental

Aplicación móvil desarrollada con Expo y React Native para resolver cálculos mentales bajo presión de tiempo.

## Funcionalidades

- Dificultades: fácil, medio y difícil.
- Modos: clásico, verdadero/falso, multiple choice y contra reloj.
- Cantidad de operaciones configurable.
- Tiempo máximo por operación según dificultad.
- Puntaje por precisión y velocidad.
- Registro de respuestas, tiempos de reacción e historial.
- Mejores puntajes y estadísticas persistidas localmente.
- Reinicio de partida e historial.
- Estadísticas avanzadas con barras por modo.

## Ejecutar

```bash
npm install
npx expo start
```

Para web local:

```bash
npx expo start --web
```

## Verificaciones

```bash
npm run lint
npm run typecheck
```

También se verificó la exportación web en modo offline:

```bash
EXPO_OFFLINE=1 EXPO_NO_DEPENDENCY_VALIDATION=1 npx expo export --platform web --max-workers 1 --output-dir dist-verify
```

## Entrega

- Descripción de funcionalidades y decisiones: `docs/funcionalidades-y-decisiones.md`
- Capturas de pantalla: `docs/screenshots/`

## Organización

- `lib/mental-game.ts`: reglas del juego, operaciones, puntaje y estadísticas.
- `hooks/use-round-controller.ts`: estado de la ronda, timers y acciones de respuesta.
- `hooks/use-game-history.ts`: persistencia local con AsyncStorage.
- `components/game/`: paneles de configuración, juego y resultados.
- `components/stats/`: historial, mejores puntajes y estadísticas.
- `components/common/`: botones, métricas, barras y títulos reutilizables.
