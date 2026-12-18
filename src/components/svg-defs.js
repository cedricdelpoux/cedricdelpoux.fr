export const SvgDefs = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="fixed h-0"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="svg-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" style={{stopColor: "var(--color-secondary)"}} />
        <stop offset="100%" style={{stopColor: "var(--color-primary)"}} />
      </linearGradient>
      <filter id="svg-shadow" height="130%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="4" />
        <feOffset dx="0" dy="0" result="offsetblur" />
        <feComponentTransfer>
          <feFuncA type="linear" slope="0.1" />
        </feComponentTransfer>
        <feMerge>
          <feMergeNode />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="filter-gradient" primitiveUnits="objectBoundingBox">
        <feImage
          x="0%"
          y="0%"
          width="100%"
          height="100%"
          preserveAspectRatio="none"
          href="#svg-gradient"
        />
        <feComposite operator="in" in2="SourceGraphic" />
      </filter>
    </defs>
  </svg>
)
