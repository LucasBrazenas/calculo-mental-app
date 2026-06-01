# Desafío Cálculo Mental

Aplicación móvil desarrollada con Expo y React Native para resolver cálculos mentales bajo presión de tiempo.

## Requisitos

- Node.js 20.19 o superior. Expo SDK 54 usa React Native 0.81 y React 19.1.
- npm.
- Expo Go en el celular, si querés probarlo en un dispositivo físico.

## Instalación

```bash
npm install
```

Si npm intenta ejecutar `C:\Windows\System32\cmd.exe` en macOS, revisá que no exista una configuración `script-shell` apuntando a Windows:

```bash
npm config get script-shell
npm config delete script-shell
```

También puede estar en un `.npmrc` del proyecto.

## Cómo correr el proyecto

Para abrir el servidor de desarrollo:

```bash
npm start
```

Eso ejecuta `expo start`. Desde la terminal podés abrir:

- Android: presioná `a`.
- iOS Simulator: presioná `i`.
- Web: presioná `w`.
- Celular: escaneá el QR con Expo Go.

También podés usar los scripts directos:

```bash
npm run android
npm run ios
npm run web
```

## Verificaciones

```bash
npm run lint
npm run typecheck
```

## Qué hace la app

- Dificultades: fácil, medio y difícil.
- Modos: clásico, verdadero/falso, multiple choice y contra reloj.
- Cantidad de operaciones configurable.
- Tiempo máximo por operación según dificultad.
- Puntaje por precisión y velocidad.
- Registro de respuestas, tiempos de reacción e historial.
- Mejores puntajes y estadísticas persistidas localmente.
- Reinicio de partida e historial.
- Estadísticas avanzadas con barras por modo.

## Cómo está organizado

- `app/_layout.tsx`: layout raíz de Expo Router. Configura navegación, tema y `SafeAreaProvider`.
- `app/(tabs)/_layout.tsx`: define las dos pestañas principales: juego y estadísticas.
- `app/(tabs)/index.tsx`: pantalla del juego. Decide si mostrar configuración, partida o resultados.
- `app/(tabs)/explore.tsx`: pantalla de estadísticas. Recarga el historial cuando la pestaña recibe foco.
- `lib/mental-game.ts`: reglas puras del juego: operaciones, opciones, tiempos, puntaje y estadísticas.
- `hooks/use-round-controller.ts`: estado de una ronda en curso: timers, respuestas, puntaje y finalización.
- `hooks/use-game-history.ts`: lectura y escritura del historial local con AsyncStorage.
- `components/game/`: paneles visuales de configuración, partida y resultados.
- `components/stats/`: historial, mejores puntajes y resumen estadístico.
- `components/common/`: botones, métricas, barras y títulos reutilizables.
- `types/game.ts`: tipos compartidos y configuración inicial.

## Cómo funciona el código

La app separa bastante la lógica de la interfaz. Las reglas viven en `lib/mental-game.ts`, donde se crean operaciones según la dificultad. En fácil aparecen sumas y restas chicas; en medio se agregan multiplicaciones; en difícil también pueden aparecer divisiones exactas. Esa misma capa genera desafíos para cada modo: resultado libre, verdadero/falso o multiple choice.

La pantalla principal usa `useRoundController`. Ese hook guarda la fase actual (`setup`, `playing` o `results`), la configuración elegida, la pregunta actual, el puntaje y el tiempo restante. Cuando empieza una ronda, crea la primera pregunta; cada respuesta se registra con tiempo de reacción, estado y cambio de puntaje. Después de una pausa corta, avanza a la siguiente pregunta o termina la ronda.

El modo contra reloj usa dos tiempos al mismo tiempo: el límite de la pregunta actual y el límite total de la ronda. Si se acaba el tiempo o hay una respuesta incorrecta, la ronda termina. En los otros modos, la ronda termina al completar la cantidad configurada de operaciones.

Cuando una ronda termina, `createRoundRecord` arma un registro con fecha, respuestas, puntaje y estadísticas calculadas. `useGameHistory` lo guarda en AsyncStorage y conserva hasta 80 rondas. La pestaña de estadísticas toma esos registros, calcula promedios, precisión, mejores puntajes y rendimiento por modo.

## Notas

- El historial se guarda solo en el dispositivo o navegador local.
- Los avisos de paquetes deprecados durante `npm install` vienen de dependencias transitivas.
- El proyecto usa Expo SDK 54, por eso conviene instalar paquetes Expo con `npx expo install paquete` cuando se agreguen nuevas librerías del SDK.
