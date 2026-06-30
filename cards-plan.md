# Rediseño de la sección de cartas

Quiero rediseñar completamente la sección de cartas de mi aplicación
para que se sienta como un juego de mesa real. El objetivo principal es
que la interfaz transmita la sensación de estar robando cartas desde un
mazo físico, utilizando animaciones fluidas y una jerarquía visual
clara. Por ahora **NO** quiero diseñar el aspecto gráfico definitivo de
las cartas (colores, ilustraciones, tipografía, etc.), sino únicamente
la estructura, el layout y las animaciones. El diseño visual definitivo
lo realizaré posteriormente.

## Objetivo general

La pantalla debe estar centrada en un mazo de cartas y en la carta
actualmente visible.

Debe existir siempre un mazo visible sobre la mesa. Este mazo nunca
desaparece y representa el lugar desde donde se roban las cartas.

Encima del mazo debe mostrarse la carta actual, ligeramente más grande,
con una sombra y una pequeña separación visual para dar la sensación de
que acaba de ser sacada del mazo.

La composición debe transmitir profundidad, utilizando perspectiva,
sombras y diferentes niveles de elevación.

## Layout

-   Parte central:
    -   Mazo de cartas en perspectiva.
    -   Carta actual superpuesta encima del mazo.
-   Parte inferior:
    -   Botón **Anterior** (izquierda).
    -   Botón **Siguiente** (centro).
    -   Botón **Nueva carta** (derecha).

La carta debe ocupar gran parte del espacio disponible y ser el elemento
principal.

## Diseño provisional de las cartas

-   Proporción realista de carta de juego.
-   Bordes redondeados.
-   Sombra pronunciada.
-   Fondo simple.
-   Espacio para título.
-   Espacio para contenido.
-   Márgenes internos.

No invertir tiempo en decoración; solo preparar el contenedor.

## Diseño del mazo

El mazo debe construirse con varias cartas superpuestas:

-   Entre 5 y 8 cartas visibles.
-   Ligera separación.
-   Rotaciones muy sutiles.
-   Sombras.
-   Perspectiva.

El mazo siempre permanece visible.

## Animación de "Nueva carta"

1.  La carta actual se descarta con una animación (deslizar, girar
    ligeramente y desaparecer).
2.  La nueva carta sale físicamente desde el mazo.
3.  La nueva carta asciende, aumenta ligeramente de tamaño, corrige su
    inclinación y termina centrada sobre el mazo.

Debe sentirse como **robar una carta**, no como cambiar un componente.

## Historial

Cada carta obtenida se conserva.

Ejemplo:

Carta 1 → Carta 2 → Carta 3 → Carta 4

Todas permanecen disponibles para navegar.

## Navegación

Mantener un índice del historial.

### Anterior

-   Muestra la carta anterior.
-   No roba cartas.
-   No modifica el historial.
-   Deshabilitado en la primera carta.

### Siguiente

-   Muestra la siguiente carta existente.
-   No roba cartas.
-   Deshabilitado en la última carta.

### Nueva carta

-   Siempre roba una carta nueva.
-   Siempre la agrega al final del historial.
-   Nunca reemplaza cartas existentes.

## Caso importante

Si el historial contiene:

1.  Carta 1
2.  Carta 2
3.  Carta 3
4.  Carta 4
5.  Carta 5

y el usuario está viendo la Carta 3, al pulsar **Nueva carta** el
resultado debe ser:

1.  Carta 1
2.  Carta 2
3.  Carta 3
4.  Carta 4
5.  Carta 5
6.  Carta 6

La interfaz debe mostrar inmediatamente la Carta 6.

Nunca eliminar cartas del historial.

## Animaciones de navegación

Los botones **Anterior** y **Siguiente** no deben usar la animación de
robar del mazo.

Solo deben realizar una transición sencilla (slide, carrusel o fade).

## Experiencia

La interfaz debe transmitir que:

-   Existe un mazo físico.
-   Las cartas nuevas provienen del mazo.
-   Existe un historial completo.
-   Es posible navegar libremente.
-   Robar una carta siempre agrega una nueva al final.

## Consideraciones técnicas

-   Código modular.
-   Componentes separados para mazo, carta y controles.
-   Animaciones reutilizables.
-   Lógica desacoplada.
-   Facilitar el reemplazo del diseño provisional por el definitivo sin
    modificar la lógica.
