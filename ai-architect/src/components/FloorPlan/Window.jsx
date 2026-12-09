const Window = ({ windowData }) => {
  if (!windowData) return null;

  const {
    x,
    y,
    width = 40,
    height = 5,
    side = "top",
  } = windowData;

  const color = "#38BDF8";

  if (side === "top") {
    return (
      <rect
        x={x}
        y={y - height / 2}
        width={width}
        height={height}
        fill={color}
      />
    );
  }

  if (side === "bottom") {
    return (
      <rect
        x={x}
        y={y - height / 2}
        width={width}
        height={height}
        fill={color}
      />
    );
  }

  if (side === "left") {
    return (
      <rect
        x={x - height / 2}
        y={y}
        width={height}
        height={width}
        fill={color}
      />
    );
  }

  if (side === "right") {
    return (
      <rect
        x={x - height / 2}
        y={y}
        width={height}
        height={width}
        fill={color}
      />
    );
  }

  return null;
};

export default Window;