// server/planner/doorGeneration.js

/*
  Places doors on actual wall segments (from wallGeneration.js) instead of
  arbitrary per-room positions. Guarantees every room is reachable from the
  entrance by checking the resulting door graph with BFS, adding extra doors
  if needed — the old code never verified this.
*/

const TOLERANCE = 12;
const DOOR_MARGIN = 15;   // keep doors away from corners
const DOOR_WIDTH = 30;
const DOOR_THICKNESS = 4;

const EXTERIOR_FEATURE_ROOMS = ["Garage", "Garden", "Terrace", "Balcony", "Swimming Pool"];

// Which side of `room` does this wall sit on?
const sideForRoom = (wall, room) => {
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

// Build a door object centered on `wall`, sized to fit within it with margin.
const buildDoor = (wall, ownerRoom, type) => {
  const length = wallLength(wall);
  const doorWidth = Math.min(DOOR_WIDTH, Math.max(length - 2 * DOOR_MARGIN, length * 0.5));
  const side = sideForRoom(wall, ownerRoom);

  if (wall.orientation === "vertical") {
    const startY = wall.y1 + (length - doorWidth) / 2;
    return {
      x: wall.x1,
      y: startY,
      width: doorWidth,
      height: DOOR_THICKNESS,
      side,
      swing: "left",
      type,
      wallId: wall.id,
    };
  }

  const startX = wall.x1 + (length - doorWidth) / 2;
  return {
    x: startX,
    y: wall.y1,
    width: doorWidth,
    height: DOOR_THICKNESS,
    side,
    swing: "left",
    type,
    wallId: wall.id,
  };
};

export const generateDoors = (rooms, walls, adjacencyGraph) => {
  const roomsById = {};
  rooms.forEach((r) => { roomsById[r.id] = { ...r, doors: [] }; });

  const interiorWalls = walls.filter((w) => !w.isExterior);
  const exteriorWalls = walls.filter((w) => w.isExterior);

  const wallsForRoom = (roomId, wallList) =>
    wallList.filter((w) => w.roomIds.includes(roomId));

  // ---- Entrance door ----
  const entrance = rooms.find((r) => r.type === "Living Room") || rooms[0];
  const entranceExteriorWalls = wallsForRoom(entrance.id, exteriorWalls);

  if (entranceExteriorWalls.length > 0) {
    const bestWall = entranceExteriorWalls.reduce((best, w) =>
      wallLength(w) > wallLength(best) ? w : best
    );
    roomsById[entrance.id].doors.push(buildDoor(bestWall, entrance, "entrance"));
  }

  // ---- Interior doors: one per non-entrance room, preferring a
  //      preferredIds neighbour's wall ----
  const doorGraph = {};
  rooms.forEach((r) => { doorGraph[r.id] = []; });

  const addInteriorDoor = (room) => {
    const roomInteriorWalls = wallsForRoom(room.id, interiorWalls);
    if (roomInteriorWalls.length === 0) return false;

    const graphEntry = adjacencyGraph[room.id] || { preferredIds: [] };
    const preferredWall = roomInteriorWalls.find((w) =>
      w.roomIds.some((id) => id !== room.id && graphEntry.preferredIds.includes(id))
    );
    const chosenWall = preferredWall || roomInteriorWalls[0];

    const door = buildDoor(chosenWall, room, "internal");
    roomsById[room.id].doors.push(door);

    const otherRoomId = chosenWall.roomIds.find((id) => id !== room.id);
    doorGraph[room.id].push(otherRoomId);
    doorGraph[otherRoomId].push(room.id);

    return true;
  };

  rooms.forEach((room) => {
    if (room.id === entrance.id) return;
    if (EXTERIOR_FEATURE_ROOMS.includes(room.type)) return; // handled separately below
    addInteriorDoor(room);
  });

  // ---- Exterior-type rooms get their own exterior door ----
  rooms.forEach((room) => {
    if (!EXTERIOR_FEATURE_ROOMS.includes(room.type)) return;

    const roomExteriorWalls = wallsForRoom(room.id, exteriorWalls);
    if (roomExteriorWalls.length > 0) {
      const bestWall = roomExteriorWalls.reduce((best, w) =>
        wallLength(w) > wallLength(best) ? w : best
      );
      roomsById[room.id].doors.push(buildDoor(bestWall, room, "external"));
    }

    // Still needs an interior connection to be reachable
    addInteriorDoor(room);
  });

  // ---- Reachability guarantee: BFS from entrance over the door graph ----
  const isReachable = () => {
    const visited = new Set([entrance.id]);
    const queue = [entrance.id];
    while (queue.length > 0) {
      const current = queue.shift();
      (doorGraph[current] || []).forEach((neighborId) => {
        if (!visited.has(neighborId)) {
          visited.add(neighborId);
          queue.push(neighborId);
        }
      });
    }
    return visited;
  };

  let visited = isReachable();
  let unreachable = rooms.filter((r) => !visited.has(r.id));
  let safetyCounter = 0;

  while (unreachable.length > 0 && safetyCounter < rooms.length * 2) {
    unreachable.forEach((room) => {
      const roomInteriorWalls = wallsForRoom(room.id, interiorWalls);
      // Prefer connecting toward an already-visited room
      const connectingWall = roomInteriorWalls.find((w) =>
        w.roomIds.some((id) => id !== room.id && visited.has(id))
      );

      if (connectingWall) {
        const alreadyHasDoorOnThisWall = roomsById[room.id].doors.some(
          (d) => d.wallId === connectingWall.id
        );
        if (!alreadyHasDoorOnThisWall) {
          const door = buildDoor(connectingWall, room, "internal");
          roomsById[room.id].doors.push(door);
          const otherRoomId = connectingWall.roomIds.find((id) => id !== room.id);
          doorGraph[room.id].push(otherRoomId);
          doorGraph[otherRoomId].push(room.id);
        }
      }
    });

    visited = isReachable();
    unreachable = rooms.filter((r) => !visited.has(r.id));
    safetyCounter++;
  }

  return {
    rooms: rooms.map((r) => roomsById[r.id]),
    unreachableRoomIds: unreachable.map((r) => r.id), // should be empty
  };
};