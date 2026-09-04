/**
 * Filtros de papel rasgado compartidos por cartas y tablero.
 * Se monta una vez por página; los estilos que los usan viven en globals.css.
 * Todos tiemblan salvo #torn-cut: un botón con el texto vibrando se vuelve
 * ilegible, así que ese recorta el papel y lo deja quieto.
 */
export function TornFilters() {
  return (
    <svg width="0" height="0" aria-hidden className="absolute">
      <defs>
        {/* Borde rasgado de la carta activa */}
        <filter id="torn">
          <feTurbulence type="turbulence" baseFrequency="0.013" numOctaves={3} seed={1} result="n">
            <animate
              attributeName="seed"
              values="1;2;3;4;5;6;7;8"
              dur="1s"
              calcMode="discrete"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="n" scale={6} xChannelSelector="R" yChannelSelector="G" />
        </filter>

        {/* Reverso del mazo. Desfasado respecto de #torn para que las cartas
            del mazo no tiemblen todas al unísono con la carta activa. */}
        <filter id="torn-b">
          <feTurbulence type="turbulence" baseFrequency="0.014" numOctaves={3} seed={4} result="nb">
            <animate
              attributeName="seed"
              values="4;5;6;7;8;9;10;11"
              dur="1.15s"
              calcMode="discrete"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="nb" scale={6} xChannelSelector="R" yChannelSelector="G" />
        </filter>

        {/* Casillas del tablero: mismo grano, desplazamiento chico. La casilla
            mide ~50 px, así que scale 2 ya se lee como borde rasgado. */}
        <filter id="torn-soft">
          <feTurbulence type="turbulence" baseFrequency="0.05" numOctaves={3} seed={2} result="ns">
            <animate
              attributeName="seed"
              values="2;3;4;5;6;7;8;9"
              dur="0.9s"
              calcMode="discrete"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="ns" scale={2} xChannelSelector="R" yChannelSelector="G" />
        </filter>

        {/* Botones: papel recortado, sin temblor (el texto tiene que leerse) */}
        <filter id="torn-cut">
          <feTurbulence type="turbulence" baseFrequency="0.04" numOctaves={3} seed={7} result="nc" />
          <feDisplacementMap in="SourceGraphic" in2="nc" scale={2.5} xChannelSelector="R" yChannelSelector="G" />
        </filter>

        {/* Temblor casi imperceptible para el texto de las franjas */}
        <filter id="micro">
          <feTurbulence type="turbulence" baseFrequency="0.02" numOctaves={2} seed={1} result="mn">
            <animate
              attributeName="seed"
              values="1;2;3;4;5;6;7;8"
              dur="1s"
              calcMode="discrete"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="mn" scale={1} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}
