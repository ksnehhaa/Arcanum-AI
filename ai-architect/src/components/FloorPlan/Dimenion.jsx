const toFeet = (units) => Math.round(units / 10); // same scale Room.jsx already uses

const Dimension = ({ walls, bounds }) => {
  if (!walls || walls.length === 0) return null;

  const exteriorWalls = walls.filter((w) => w.isExterior);
  const centerX = (bounds.minX + bounds.maxX) / 2;
  const centerY = (bounds.minY + bounds.maxY) / 2;
  const OFFSET = 36;

  return (
    <g stroke="#9CA3AF" strokeWidth="1">
      {exteriorWalls.map((wall) => {
                if (wall.orientation === "horizontal") {
          const length = toFeet(wall.x2 - wall.x1);
          if (length < 3) return null;

          const y = wall.y1;
          const isTop = y < centerY;
          const dimY = isTop ? y - OFFSET : y + OFFSET;
          const textY = isTop ? dimY - 6 : dimY + 14;

          return (
            <g key={wall.id}>
              <line x1={wall.x1} y1={y} x2={wall.x1} y2={dimY} />
              <line x1={wall.x2} y1={y} x2={wall.x2} y2={dimY} />
              <line x1={wall.x1} y1={dimY} x2={wall.x2} y2={dimY} />
              <text
                x={(wall.x1 + wall.x2) / 2}
                y={textY}
                textAnchor="middle"
                fontSize="11"
                fill="#6B7280"
                stroke="none"
              >
                {length}'
              </text>
            </g>
          );
        }

        // vertical wall
                // vertical wall
        const length = toFeet(wall.y2 - wall.y1);
        if (length < 3) return null;
        const x = wall.x1;
        const isLeft = x < centerX;
        const dimX = isLeft ? x - OFFSET : x + OFFSET;
        const textX = isLeft ? dimX - 8 : dimX + 8;
        const midY = (wall.y1 + wall.y2) / 2;

        return (
          <g key={wall.id}>
            <line x1={x} y1={wall.y1} x2={dimX} y2={wall.y1} />
            <line x1={x} y1={wall.y2} x2={dimX} y2={wall.y2} />
            <line x1={dimX} y1={wall.y1} x2={dimX} y2={wall.y2} />
            <text
              x={textX}
              y={midY}
              textAnchor="middle"
              fontSize="11"
              fill="#6B7280"
              stroke="none"
              transform={`rotate(${isLeft ? -90 : 90}, ${textX}, ${midY})`}
            >
              {length}'
            </text>
          </g>
        );
      })}
    </g>
  );
};

export default Dimension;