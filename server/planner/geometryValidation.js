// server/planner/geometryValidation.js

/*
  Validates a placed room layout: checks for overlaps, disconnected rooms,
  and unreachable rooms. This is the explicit validation pass the brief
  requires — nothing downstream should trust placement blindly.
*/

const TOLERANCE = 12;

const overlaps = (a, b, gap = 0) => {
  return !(
    a.x + a.width + gap <= b.x ||
    a.x >= b.x + b.width + gap ||
    a.y + a.height + gap <= b.y ||
    a.y >= b.y + b.height + gap
  );
};

const horizontalOverlap = (a, b) => {
  return Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x) > TOLERANCE;
};

const verticalOverlap = (a, b) => {
  return Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y) > TOLERANCE;
};

// Do two rooms share a real wall edge (touching, not just overlapping)?
const shareWall = (a, b) => {
  const touchesRight = Math.abs(a.x + a.width - b.x) <= TOLERANCE && verticalOverlap(a, b);
  const touchesLeft = Math.abs(b.x + b.width - a.x) <= TOLERANCE && verticalOverlap(a, b);
  const touchesBottom = Math.abs(a.y + a.height - b.y) <= TOLERANCE && horizontalOverlap(a, b);
  const touchesTop = Math.abs(b.y + b.height - a.y) <= TOLERANCE && horizontalOverlap(a, b);

  return touchesRight || touchesLeft || touchesBottom || touchesTop;
};

// =====================================================
// CHECK 1: OVERLAPS
// =====================================================

const checkOverlaps = (rooms) => {
  const issues = [];

  for (let i = 0; i < rooms.length; i++) {
    for (let j = i + 1; j < rooms.length; j++) {
      if (overlaps(rooms[i], rooms[j], -TOLERANCE)) {
        // Using -TOLERANCE as gap means we only flag REAL overlaps,
        // not rooms that are merely touching at a shared edge.
        issues.push({
          type: "overlap",
          message: `Room ${rooms[i].id} (${rooms[i].type}) overlaps room ${rooms[j].id} (${rooms[j].type})`,
          roomIds: [rooms[i].id, rooms[j].id],
        });
      }
    }
  }

  return issues;
};

// =====================================================
// CHECK 2: BUILD SHARED-WALL GRAPH (used by both remaining checks)
// =====================================================

const buildWallGraph = (rooms) => {
  const graph = {};
  rooms.forEach((room) => {
    graph[room.id] = [];
  });

  for (let i = 0; i < rooms.length; i++) {
    for (let j = i + 1; j < rooms.length; j++) {
      if (shareWall(rooms[i], rooms[j])) {
        graph[rooms[i].id].push(rooms[j].id);
        graph[rooms[j].id].push(rooms[i].id);
      }
    }
  }

  return graph;
};

// =====================================================
// CHECK 3: FLOATING ROOMS (zero connections at all)
// =====================================================

const checkFloatingRooms = (rooms, wallGraph) => {
  const issues = [];

  rooms.forEach((room) => {
    if (wallGraph[room.id].length === 0) {
      issues.push({
        type: "floating",
        message: `Room ${room.id} (${room.type}) shares no wall with any other room — it is disconnected from the building`,
        roomIds: [room.id],
      });
    }
  });

  return issues;
};

// =====================================================
// CHECK 4: REACHABILITY FROM ENTRANCE (BFS)
// =====================================================

const checkReachability = (rooms, wallGraph) => {
  const issues = [];

  if (rooms.length === 0) return issues;

  // Entrance = Living Room if present, else the first room (matches
  // roomPlacement.js's seed logic)
  const entrance = rooms.find((r) => r.type === "Living Room") || rooms[0];

  const visited = new Set([entrance.id]);
  const queue = [entrance.id];

  while (queue.length > 0) {
    const currentId = queue.shift();
    (wallGraph[currentId] || []).forEach((neighborId) => {
      if (!visited.has(neighborId)) {
        visited.add(neighborId);
        queue.push(neighborId);
      }
    });
  }

  rooms.forEach((room) => {
    if (!visited.has(room.id)) {
      issues.push({
        type: "unreachable",
        message: `Room ${room.id} (${room.type}) is not reachable from the entrance (${entrance.type}) through connected walls`,
        roomIds: [room.id],
      });
    }
  });

  return issues;
};

// =====================================================
// MAIN VALIDATION
// =====================================================

export const validateLayout = (rooms) => {
  const overlapIssues = checkOverlaps(rooms);
  const wallGraph = buildWallGraph(rooms);
  const floatingIssues = checkFloatingRooms(rooms, wallGraph);
  const reachabilityIssues = checkReachability(rooms, wallGraph);

  const issues = [...overlapIssues, ...floatingIssues, ...reachabilityIssues];

  return {
    valid: issues.length === 0,
    issues,
  };
};