// server/planner/wallGeneration.js

/*
  Generates wall segments as shared, first-class entities — replacing the
  per-room rect drawing in Wall.jsx that caused double-thickness walls at
  every shared boundary. Each physical wall is represented exactly once.
*/

const TOLERANCE = 12;

// Returns the overlapping [start, end] of two ranges, or null if the
// overlap is too small to count as a real shared wall.
const overlapRange = (aStart, aEnd, bStart, bEnd) => {
  const start = Math.max(aStart, bStart);
  const end = Math.min(aEnd, bEnd);
  return end - start > TOLERANCE ? [start, end] : null;
};

// Given a full range and a list of covered sub-intervals, return the
// leftover uncovered intervals (merging overlapping covered intervals first).
const subtractIntervals = (start, end, coveredIntervals) => {
  if (coveredIntervals.length === 0) return [[start, end]];

  const sorted = [...coveredIntervals].sort((a, b) => a[0] - b[0]);
  const merged = [];

  sorted.forEach(([s, e]) => {
    const last = merged[merged.length - 1];
    if (last && s <= last[1] + TOLERANCE) {
      last[1] = Math.max(last[1], e);
    } else {
      merged.push([s, e]);
    }
  });

  const result = [];
  let cursor = start;
  merged.forEach(([s, e]) => {
    if (s - cursor > TOLERANCE) result.push([cursor, s]);
    cursor = Math.max(cursor, e);
  });
  if (end - cursor > TOLERANCE) result.push([cursor, end]);

  return result;
};

export const generateWalls = (rooms) => {
  const walls = [];
  let nextWallId = 1;

  rooms.forEach((room) => {
    const rightPos = room.x + room.width;
    const bottomPos = room.y + room.height;
    const leftPos = room.x;
    const topPos = room.y;

    // ---- RIGHT edge -> interior walls with neighbours to the right ----
    const coveredRight = [];
    rooms.forEach((other) => {
      if (other.id === room.id) return;
      if (Math.abs(other.x - rightPos) <= TOLERANCE) {
        const overlap = overlapRange(room.y, bottomPos, other.y, other.y + other.height);
        if (overlap) {
          walls.push({
            id: nextWallId++,
            x1: rightPos, y1: overlap[0], x2: rightPos, y2: overlap[1],
            orientation: "vertical",
            thickness: 6,
            isExterior: false,
            roomIds: [room.id, other.id],
          });
          coveredRight.push(overlap);
        }
      }
    });
    subtractIntervals(room.y, bottomPos, coveredRight).forEach(([s, e]) => {
      walls.push({
        id: nextWallId++,
        x1: rightPos, y1: s, x2: rightPos, y2: e,
        orientation: "vertical",
        thickness: 8,
        isExterior: true,
        roomIds: [room.id],
      });
    });

    // ---- BOTTOM edge -> interior walls with neighbours below ----
    const coveredBottom = [];
    rooms.forEach((other) => {
      if (other.id === room.id) return;
      if (Math.abs(other.y - bottomPos) <= TOLERANCE) {
        const overlap = overlapRange(room.x, rightPos, other.x, other.x + other.width);
        if (overlap) {
          walls.push({
            id: nextWallId++,
            x1: overlap[0], y1: bottomPos, x2: overlap[1], y2: bottomPos,
            orientation: "horizontal",
            thickness: 6,
            isExterior: false,
            roomIds: [room.id, other.id],
          });
          coveredBottom.push(overlap);
        }
      }
    });
    subtractIntervals(room.x, rightPos, coveredBottom).forEach(([s, e]) => {
      walls.push({
        id: nextWallId++,
        x1: s, y1: bottomPos, x2: e, y2: bottomPos,
        orientation: "horizontal",
        thickness: 8,
        isExterior: true,
        roomIds: [room.id],
      });
    });

    // ---- LEFT edge -> only exterior portions not already covered by a
    //      neighbour's right edge (that interior wall was already added above) ----
    const coveredLeft = [];
    rooms.forEach((other) => {
      if (other.id === room.id) return;
      if (Math.abs(other.x + other.width - leftPos) <= TOLERANCE) {
        const overlap = overlapRange(room.y, bottomPos, other.y, other.y + other.height);
        if (overlap) coveredLeft.push(overlap);
      }
    });
    subtractIntervals(room.y, bottomPos, coveredLeft).forEach(([s, e]) => {
      walls.push({
        id: nextWallId++,
        x1: leftPos, y1: s, x2: leftPos, y2: e,
        orientation: "vertical",
        thickness: 8,
        isExterior: true,
        roomIds: [room.id],
      });
    });

    // ---- TOP edge -> only exterior portions not already covered by a
    //      neighbour's bottom edge ----
    const coveredTop = [];
    rooms.forEach((other) => {
      if (other.id === room.id) return;
      if (Math.abs(other.y + other.height - topPos) <= TOLERANCE) {
        const overlap = overlapRange(room.x, rightPos, other.x, other.x + other.width);
        if (overlap) coveredTop.push(overlap);
      }
    });
    subtractIntervals(room.x, rightPos, coveredTop).forEach(([s, e]) => {
      walls.push({
        id: nextWallId++,
        x1: s, y1: topPos, x2: e, y2: topPos,
        orientation: "horizontal",
        thickness: 8,
        isExterior: true,
        roomIds: [room.id],
      });
    });
  });

  return walls;
};