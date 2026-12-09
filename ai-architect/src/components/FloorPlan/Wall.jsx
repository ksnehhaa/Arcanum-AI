const Wall = ({ wall }) => {
  if (!wall) return null;

  const { x1, y1, x2, y2, thickness = 6, isExterior } = wall;

  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={isExterior ? "#111827" : "#9CA3AF"}
      strokeWidth={thickness}
      strokeLinecap="square"
    />
  );
};

export default Wall;