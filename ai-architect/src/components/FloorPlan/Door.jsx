const Door = ({ door }) => {
  if (!door) return null;

  const {
    x,
    y,
    width = 30,
    height = 6,
    side = "bottom",
    swing = "left",
  } = door;

  const stroke = "#8B4513";

  // Door leaf + swing arc
  if (side === "bottom") {
    const hingeX = swing === "left" ? x : x + width;
    const endX = swing === "left" ? x + width : x;
    const arcDirection = swing === "left" ? 1 : 0;

    return (
      <>
        {/* Opening */}
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          fill="#FAFAFA"
        />

        {/* Door leaf */}
        <line
          x1={hingeX}
          y1={y}
          x2={hingeX}
          y2={y - width}
          stroke={stroke}
          strokeWidth="4"
        />

        {/* Swing arc */}
        <path
          d={`M ${hingeX} ${y - width}
              A ${width} ${width} 0 0 ${arcDirection} ${endX} ${y}`}
          fill="none"
          stroke={stroke}
          strokeWidth="2"
        />
      </>
    );
  }

  if (side === "top") {
    const hingeX = swing === "left" ? x : x + width;
    const endX = swing === "left" ? x + width : x;
    const arcDirection = swing === "left" ? 0 : 1;

    return (
      <>
        <rect
          x={x}
          y={y - height}
          width={width}
          height={height}
          fill="#FAFAFA"
        />

        <line
          x1={hingeX}
          y1={y}
          x2={hingeX}
          y2={y + width}
          stroke={stroke}
          strokeWidth="4"
        />

        <path
          d={`M ${hingeX} ${y + width}
              A ${width} ${width} 0 0 ${arcDirection} ${endX} ${y}`}
          fill="none"
          stroke={stroke}
          strokeWidth="2"
        />
      </>
    );
  }

  if (side === "left") {
    const hingeY = swing === "left" ? y : y + width;
    const endY = swing === "left" ? y + width : y;
    const arcDirection = swing === "left" ? 1 : 0;

    return (
      <>
        <rect
          x={x - height}
          y={y}
          width={height}
          height={width}
          fill="#FAFAFA"
        />

        <line
          x1={x}
          y1={hingeY}
          x2={x + width}
          y2={hingeY}
          stroke={stroke}
          strokeWidth="4"
        />

        <path
          d={`M ${x + width} ${hingeY}
              A ${width} ${width} 0 0 ${arcDirection} ${x} ${endY}`}
          fill="none"
          stroke={stroke}
          strokeWidth="2"
        />
      </>
    );
  }

  if (side === "right") {
    const hingeY = swing === "left" ? y : y + width;
    const endY = swing === "left" ? y + width : y;
    const arcDirection = swing === "left" ? 0 : 1;

    return (
      <>
        <rect
          x={x}
          y={y}
          width={height}
          height={width}
          fill="#FAFAFA"
        />

        <line
          x1={x}
          y1={hingeY}
          x2={x - width}
          y2={hingeY}
          stroke={stroke}
          strokeWidth="4"
        />

        <path
          d={`M ${x - width} ${hingeY}
              A ${width} ${width} 0 0 ${arcDirection} ${x} ${endY}`}
          fill="none"
          stroke={stroke}
          strokeWidth="2"
        />
      </>
    );
  }

  return null;
};

export default Door;