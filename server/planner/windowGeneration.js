// server/planner/windowGeneration.js

/*
  Places windows on true exterior wall segments (from wallGeneration.js).
  Adapted from the original floorPlanner.js window logic, which was already
  solid — this version just sources exterior-ness from real wall data
  instead of inferring it per-call.
*/

const WINDOW_MARGIN = 20;   // keep windows away from corners
const WINDOW_SIZE = 36;
const WINDOW_THICKNESS = 4;
const MAX_WINDOWS_PER_ROOM = 2;

const NO_WINDOW_ROOM_TYPES = ["Bathroom", "Washroom", "Store Room", "Staircase", "Garage"];

const sideForRoom = (wall, room) => {
  const TOLERANCE = 12;
  if (wall.orientation === "vertical") {
    if (Math.abs(wall.x1 - room.x) <= TOLERANCE) return "left";
    if (Math.abs(wall.x1 - (room.x + room.width)) <= TOLERANCE) return "right";
  } else {
    if (Math.abs(wall.y1 - room.y) <= TOLERANCE) return "top";
    if (Math.abs(wall.y1 - (room.y + room.height)) <= TOLERANCE) return "bottom";
  }
  return null;
};

const wallLength = (wall) => {
  return wall.orientation === "vertical" ? wall.y2 - wall.y1 : wall.x2 - wall.x1;
};

// Build one window centered at a given position along the wall's length.
const buildWindowAt = (wall, room, centerOffset) => {
  const side = sideForRoom(wall, room);

  if (wall.orientation === "vertical") {
    return {
      x: wall.x1,
      y: wall.y1 + centerOffset - WINDOW_SIZE / 2,
      width: WINDOW_SIZE,
      height: WINDOW_THICKNESS,
      side,
    };
  }

  return {
    x: wall.x1 + centerOffset - WINDOW_SIZE / 2,
    y: wall.y1,
    width: WINDOW_SIZE,
    height: WINDOW_THICKNESS,
    side,
  };
};

// For a wall long enough to hold 2 windows without overlap/corner collision,
// return 2 evenly spaced center offsets; otherwise just 1 centered offset.
const windowOffsetsForWall = (length) => {
  const usable = length - 2 * WINDOW_MARGIN;

  if (usable < WINDOW_SIZE) {
    return []; // wall too short for even one window
  }

  if (usable >= WINDOW_SIZE * 2 + WINDOW_MARGIN) {
    return [
      WINDOW_MARGIN + WINDOW_SIZE / 2,
      length - WINDOW_MARGIN - WINDOW_SIZE / 2,
    ];
  }

  return [length / 2];
};

export const generateWindows = (rooms, walls) => {
  const roomsById = {};
  rooms.forEach((r) => { roomsById[r.id] = { ...r, windows: [] }; });

  const exteriorWalls = walls.filter((w) => w.isExterior);

    rooms.forEach((room) => {
    if (NO_WINDOW_ROOM_TYPES.includes(room.type)) return;

    const roomExteriorWalls = exteriorWalls
      .filter((w) => w.roomIds.includes(room.id))
      .sort((a, b) => wallLength(b) - wallLength(a));

    if (roomExteriorWalls.length === 0) return;

    let windowsPlaced = 0;

    if (roomExteriorWalls.length === 1) {
      // Only one exterior wall available — allow up to 2 windows on it.
      const wall = roomExteriorWalls[0];
      const offsets = windowOffsetsForWall(wallLength(wall));
      offsets.forEach((offset) => {
        if (windowsPlaced >= MAX_WINDOWS_PER_ROOM) return;
        roomsById[room.id].windows.push(buildWindowAt(wall, room, offset));
        windowsPlaced++;
      });
    } else {
      // Multiple exterior walls available — spread one window per wall
      // (up to the max) instead of stacking both on the same side.
      for (const wall of roomExteriorWalls) {
        if (windowsPlaced >= MAX_WINDOWS_PER_ROOM) break;
        const offsets = windowOffsetsForWall(wallLength(wall));
        if (offsets.length === 0) continue;

        // Just the first (centered-most) offset from this wall
        roomsById[room.id].windows.push(buildWindowAt(wall, room, offsets[0]));
        windowsPlaced++;
      }
    }
  });

  return rooms.map((r) => roomsById[r.id]);
};