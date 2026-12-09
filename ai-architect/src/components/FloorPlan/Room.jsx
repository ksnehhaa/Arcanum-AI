import Door from "./Door";
import Window from "./Window";

const Room = ({ room }) => {
  if (!room) return null;

  const centerX = room.x + room.width / 2;
  const centerY = room.y + room.height / 2;

  return (
    <g>
      {/* Doors */}
      {room.doors?.map((door, index) => (
        <Door key={`door-${room.id}-${index}`} door={door} />
      ))}

      {/* Windows */}
      {room.windows?.map((windowData, index) => (
        <Window key={`window-${room.id}-${index}`} windowData={windowData} />
      ))}

      {/* Room name */}
      <text
        x={centerX}
        y={centerY - 8}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="16"
        fontWeight="600"
        fill="#111827"
        pointerEvents="none"
      >
        {room.type}
      </text>

      {/* Dimensions */}
      <text
        x={centerX}
        y={centerY + 14}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="11"
        fill="#6B7280"
        pointerEvents="none"
      >
        {Math.round(room.width / 10)}' × {Math.round(room.height / 10)}'
      </text>
    </g>
  );
};

export default Room;