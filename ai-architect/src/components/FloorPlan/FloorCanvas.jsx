import Room from "./Room";
import Wall from "./Wall";
import Dimension from "./Dimenion";
import { getPrefs } from "../../utils/prefs";


const FloorCanvas = ({ rooms, walls }) => {
  if (!rooms || rooms.length === 0) return null;

  const minX = Math.min(...rooms.map((room) => room.x));
  const minY = Math.min(...rooms.map((room) => room.y));
  const maxX = Math.max(...rooms.map((room) => room.x + room.width));
  const maxY = Math.max(...rooms.map((room) => room.y + room.height));

  const PADDING = 110; // a bit larger than before, to leave room for dimension lines

  const viewBoxX = minX - PADDING;
  const viewBoxY = minY - PADDING;
  const viewBoxWidth = maxX - minX + PADDING * 2;
  const viewBoxHeight = maxY - minY + PADDING * 2;

  return (
    <svg
      width="100%"
      height="100%"
      viewBox={`${viewBoxX} ${viewBoxY} ${viewBoxWidth} ${viewBoxHeight}`}
      preserveAspectRatio="xMidYMid meet"
      style={{
        width: "100%",
        height: "100%",
        display: "block",
        background: "#FAFAFA",
      }}
    >
      {/* Walls: each physical boundary drawn exactly once, shared between rooms */}
      {walls?.map((wall) => (
        <Wall key={wall.id} wall={wall} />
      ))}

      {/* Rooms: labels, doors, windows — doors/windows paint over the wall line to form openings */}
      {rooms.map((room) => (
        <Room key={room.id} room={room} />
      ))}

      {/* Overall exterior dimension lines, derived from the real wall geometry */}
      {walls && getPrefs().showDimensions && (
  <Dimension walls={walls} bounds={{ minX, minY, maxX, maxY }} />
)}
    </svg>
  );
};

export default FloorCanvas;