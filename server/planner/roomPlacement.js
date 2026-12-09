// server/planner/roomPlacement.js

/*
  Replaces layoutAlgorithm.js's row-packing with adjacency-graph-driven
  placement. Rooms are placed edge-to-edge based on their preferred
  connections, forming a coherent footprint instead of packed rows.
*/

const overlaps = (a, b, gap = 0) => {
  return !(
    a.x + a.width + gap <= b.x ||
    a.x >= b.x + b.width + gap ||
    a.y + a.height + gap <= b.y ||
    a.y >= b.y + b.height + gap
  );
};

const anyOverlap = (candidate, placedRooms) => {
  return placedRooms.some((placed) => overlaps(candidate, placed));
};

// Try placing `room` adjacent to `anchor` on each of 4 sides, choosing
// whichever valid option keeps the OVERALL footprint closest to square
// (avoids the layout snaking into a long thin strip).
const tryAttach = (room, anchor, placedRooms) => {
  const candidates = [
    { x: anchor.x + anchor.width, y: anchor.y },
    { x: anchor.x - room.width, y: anchor.y },
    { x: anchor.x, y: anchor.y + anchor.height },
    { x: anchor.x, y: anchor.y - room.height },
  ];

  let best = null;
  let bestAspectPenalty = Infinity;

  for (const candidate of candidates) {
    const testRoom = { ...room, x: candidate.x, y: candidate.y };
    if (anyOverlap(testRoom, placedRooms)) continue;

    const allRooms = [...placedRooms, testRoom];
    const minX = Math.min(...allRooms.map((r) => r.x));
    const minY = Math.min(...allRooms.map((r) => r.y));
    const maxX = Math.max(...allRooms.map((r) => r.x + r.width));
    const maxY = Math.max(...allRooms.map((r) => r.y + r.height));

    const totalWidth = maxX - minX;
    const totalHeight = maxY - minY;
    const aspectPenalty = Math.abs(totalWidth - totalHeight);

    if (aspectPenalty < bestAspectPenalty) {
      bestAspectPenalty = aspectPenalty;
      best = { x: candidate.x, y: candidate.y };
    }
  }

  return best;
};
// Find an open position anywhere along the current footprint's perimeter,
// used when a room has no valid preferred neighbour to attach to.
const findFallbackPosition = (room, placedRooms) => {
  if (placedRooms.length === 0) {
    return { x: 60, y: 60 };
  }

  // Try attaching to each already-placed room in turn, first side that fits.
  for (const anchor of placedRooms) {
    const pos = tryAttach(room, anchor, placedRooms);
    if (pos) return pos;
  }

  // Last resort: place far to the right of the current footprint's bounds.
  const maxX = Math.max(...placedRooms.map((r) => r.x + r.width));
  const minY = Math.min(...placedRooms.map((r) => r.y));
  return { x: maxX + 40, y: minY };
};

export const placeRooms = (rooms, adjacencyGraph) => {
  if (!rooms || rooms.length === 0) return [];

  const placed = [];
  const remaining = [...rooms];

  // ---- Seed: start with Living Room if present, else the first room ----
  const seedIndex = remaining.findIndex((r) => r.type === "Living Room");
  const seed = remaining.splice(seedIndex >= 0 ? seedIndex : 0, 1)[0];
  placed.push({ ...seed, x: 60, y: 60 });

  // ---- Iteratively place remaining rooms ----
  while (remaining.length > 0) {
    // Pick the unplaced room with the most already-placed preferred neighbours
    let bestIndex = 0;
    let bestScore = -1;

    remaining.forEach((room, index) => {
      const graphEntry = adjacencyGraph[room.id];
      if (!graphEntry) return;

      const placedIds = placed.map((p) => p.id);
      const score = graphEntry.preferredIds.filter((id) => placedIds.includes(id)).length;

      if (score > bestScore) {
        bestScore = score;
        bestIndex = index;
      }
    });

    const room = remaining.splice(bestIndex, 1)[0];
    const graphEntry = adjacencyGraph[room.id] || { preferredIds: [], avoidIds: [] };

    // Try attaching to the best preferred neighbour first
    let position = null;
    const preferredAnchors = placed.filter((p) => graphEntry.preferredIds.includes(p.id));

    for (const anchor of preferredAnchors) {
      position = tryAttach(room, anchor, placed);
      if (position) break;
    }

    // Fallback: attach anywhere valid, avoiding avoidIds anchors if possible
    if (!position) {
      const safeAnchors = placed.filter((p) => !graphEntry.avoidIds.includes(p.id));
      const anchorPool = safeAnchors.length > 0 ? safeAnchors : placed;

      for (const anchor of anchorPool) {
        position = tryAttach(room, anchor, placed);
        if (position) break;
      }
    }

    // Last resort
    if (!position) {
      position = findFallbackPosition(room, placed);
    }

    placed.push({ ...room, x: position.x, y: position.y });
  }

  return placed;
};