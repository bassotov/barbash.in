/** How far the bar's rim reaches for what lies further in. Grey is "look straight down", and the rim looks inward. */
const MAP = `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="56"><linearGradient id="g" x2="0" y2="1"><stop stop-color="#80ff00"/><stop offset=".1" stop-color="#80c400"/><stop offset=".2" stop-color="#809400"/><stop offset=".34" stop-color="#808000"/><stop offset=".66" stop-color="#808000"/><stop offset=".8" stop-color="#806c00"/><stop offset=".9" stop-color="#803c00"/><stop offset="1" stop-color="#800000"/></linearGradient><rect width="10" height="56" fill="url(#g)"/></svg>`;

/** Bends the page at the upper and lower rim of the glass bar. desk.module.css uses it by id as a backdrop filter. */
export function Lens() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
      <filter id="cv-glass-lens" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
        <feImage
          href={`data:image/svg+xml,${encodeURIComponent(MAP)}`}
          preserveAspectRatio="none"
          x="0"
          y="0"
          width="100%"
          height="100%"
          result="rim"
        />
        <feDisplacementMap in="SourceGraphic" in2="rim" scale="30" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}
