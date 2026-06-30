# Rediseño Mejorado de la Pantalla de Cartas

## Objetivo

Transformar la pantalla para que se sienta como una experiencia de un juego de mesa moderno. El usuario debe percibir que realmente está robando cartas desde un mazo físico, con animaciones fluidas, profundidad y una interfaz cuidada.

## Distribución general

- Reducir el espacio vacío.
- Aumentar el tamaño de la carta entre un 10% y un 15%.
- Mantener el encabezado compacto.
- Mostrar el mazo y la carta como el foco principal.
- Integrar la dificultad con la carta.
- Mantener los controles en la parte inferior.

## Fondo

Usar una textura muy sutil (madera oscura, tapete o fieltro) o un degradado radial para evitar un fondo completamente negro.

## Mazo

- Mostrar siempre un mazo detrás de la carta.
- Formado por 5–8 cartas superpuestas.
- Sombras, perspectiva y ligeras rotaciones.
- El mazo nunca desaparece.

## Carta actual

- Debe sobresalir por encima del mazo.
- Mayor sombra y profundidad.
- Diseño provisional con bordes redondeados y espacio para contenido futuro.

## Profundidad

Niveles visuales:
1. Fondo.
2. Sombra del mazo.
3. Mazo.
4. Sombra de la carta.
5. Carta.

## Animación en reposo

Movimiento vertical muy sutil o rotación de ±0.5° para dar vida a la interfaz.

## Historial

Mostrar un indicador limpio como '12 / 37' o 'Historial: 37 cartas'.

## Botones

- Anterior (secundario).
- Siguiente (secundario).
- Nueva carta (acción principal, más llamativa).

## Animación de Nueva Carta

1. La carta actual gira ligeramente y sale de la pantalla.
2. El mazo hace un pequeño rebote.
3. La nueva carta emerge desde el mazo.
4. Asciende, escala ligeramente y se centra.

Duración recomendada: 400–600 ms.

## Navegación

Anterior y Siguiente solo usan una transición simple (slide, fade o carrusel). Nunca la animación de robo.

## Historial persistente

Cada nueva carta se agrega al final del historial. Nunca se elimina ni reemplaza una carta existente, incluso si el usuario estaba navegando cartas anteriores.

## Dificultad

La dificultad debe integrarse visualmente como una etiqueta unida a la carta.

## Objetivo final

La experiencia debe recordar a juegos de cartas modernos: un mazo físico visible, una carta principal que emerge del mazo, animaciones naturales y una navegación clara entre el historial.