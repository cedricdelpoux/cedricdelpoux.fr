const EDGE_PADDING = 12
const SIDE_PADDING = 48
const TOP_PADDING = 120
const BOTTOM_PADDING = 48

export const CORNER_STYLE = {left: EDGE_PADDING, bottom: EDGE_PADDING}

export const getEdgeStyle = (x, y) => ({
  left: `calc(${SIDE_PADDING}px + (100% - ${2 * SIDE_PADDING}px) * ${x})`,
  top: `calc(${TOP_PADDING}px + (100% - ${TOP_PADDING + BOTTOM_PADDING}px) * ${y})`,
  transform: `translate(${-100 * x}%, ${-100 * y}%)`,
})

export const MapBubble = ({style, onClick, children}) => (
  <button
    type="button"
    onClick={onClick}
    className="absolute z-2 cursor-pointer rounded-1 border-0 bg-background px-1 text-1 leading-[1.8] font-bold whitespace-nowrap text-text shadow-box hover:bg-background-light"
    style={style}
  >
    {children}
  </button>
)
