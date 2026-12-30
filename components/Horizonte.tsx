/** El paisaje del reverso de las entradas: barco, sol y faro. */
export function Horizonte() {
  return (
    <svg className="horizonte" viewBox="220 0 760 230" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <circle cx="600" cy="230" r="215" className="halo" />
      <circle cx="600" cy="230" r="165" className="sol" />
      <g className="tierra">
        <path d="M300 206h118l-14 24h-90z" />
        <path d="M352 200V98l-42 102zM358 200V80l54 120z" />
        <path d="M740 230l72-40 104-10 86 50zM868 186l5-88h20l5 88zM870 92h26v5h-26zM875 90v-12l8-10 8 10v12z" />
      </g>
    </svg>
  );
}
