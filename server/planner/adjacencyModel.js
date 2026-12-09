// server/planner/adjacencyModel.js

/*
  Defines which room types should be adjacent to which, and how strongly.
  This is a static architectural knowledge base — it does not know about
  a specific project's actual rooms yet. Stage 3 (placement) will query
  this against the real room list.
*/

// =====================================================
// ADJACENCY PREFERENCES
// preferred: rooms this type WANTS to share a wall with, ranked
// avoid: rooms this type should NOT directly share a wall with
// zone: rough zone grouping, used as a placement tiebreaker
// =====================================================

export const ADJACENCY_RULES = {
  "Living Room": {
    zone: "public",
    preferred: ["Dining Room", "Kitchen", "Entrance"],
    avoid: ["Bathroom", "Master Bedroom"],
    needsCirculationTo: ["Bedroom", "Master Bedroom"],
  },
  "Dining Room": {
    zone: "public",
    preferred: ["Kitchen", "Living Room"],
    avoid: ["Bathroom"],
    needsCirculationTo: [],
  },
  Kitchen: {
    zone: "service",
    preferred: ["Dining Room", "Laundry", "Store Room"],
    avoid: ["Bedroom", "Master Bedroom", "Bathroom"],
    needsCirculationTo: [],
  },
  "Master Bedroom": {
    zone: "private",
    preferred: ["Bathroom", "Balcony"],
    avoid: ["Kitchen", "Living Room", "Dining Room"],
    needsCirculationTo: ["Living Room"],
  },
  Bedroom: {
    zone: "private",
    preferred: ["Bathroom"],
    avoid: ["Kitchen", "Living Room"],
    needsCirculationTo: ["Living Room"],
  },
  "Guest Bedroom": {
    zone: "private",
    preferred: ["Bathroom"],
    avoid: ["Kitchen"],
    needsCirculationTo: ["Living Room"],
  },
  Bathroom: {
    zone: "private",
    preferred: ["Bedroom", "Master Bedroom"],
    avoid: ["Kitchen", "Dining Room", "Living Room"],
    needsCirculationTo: [],
  },
  Staircase: {
    zone: "circulation",
    preferred: ["Living Room"],
    avoid: [],
    needsCirculationTo: [],
  },
  Laundry: {
    zone: "service",
    preferred: ["Kitchen", "Store Room"],
    avoid: ["Living Room", "Master Bedroom"],
    needsCirculationTo: [],
  },
  "Store Room": {
    zone: "service",
    preferred: ["Kitchen", "Laundry"],
    avoid: ["Living Room"],
    needsCirculationTo: [],
  },
  "Home Office": {
    zone: "semi-private",
    preferred: ["Living Room"],
    avoid: ["Kitchen", "Bathroom"],
    needsCirculationTo: [],
  },
  Gym: {
    zone: "semi-private",
    preferred: [],
    avoid: ["Kitchen"],
    needsCirculationTo: ["Living Room"],
  },
  Garage: {
    zone: "exterior",
    preferred: ["Entrance"],
    avoid: [],
    needsCirculationTo: [],
    exterior: true,
  },
  Garden: { zone: "exterior", preferred: [], avoid: [], needsCirculationTo: [], exterior: true },
  "Swimming Pool": { zone: "exterior", preferred: ["Garden"], avoid: [], needsCirculationTo: [], exterior: true },
  Balcony: { zone: "exterior", preferred: ["Master Bedroom", "Bedroom"], avoid: [], needsCirculationTo: [], exterior: true },
  Terrace: { zone: "exterior", preferred: ["Living Room"], avoid: [], needsCirculationTo: [], exterior: true },

  // Commercial
  Reception: {
    zone: "public",
    preferred: ["Waiting Area", "Office"],
    avoid: ["Server Room"],
    needsCirculationTo: ["Conference Room", "Manager Cabin"],
  },
  "Waiting Area": { zone: "public", preferred: ["Reception"], avoid: [], needsCirculationTo: [] },
  Office: { zone: "semi-private", preferred: ["Office"], avoid: ["Washroom"], needsCirculationTo: ["Reception"] },
  "Conference Room": { zone: "semi-private", preferred: ["Office"], avoid: [], needsCirculationTo: ["Reception"] },
  "Meeting Room": { zone: "semi-private", preferred: ["Office"], avoid: [], needsCirculationTo: ["Reception"] },
  "Manager Cabin": { zone: "private", preferred: ["Office"], avoid: [], needsCirculationTo: ["Reception"] },
  Pantry: { zone: "service", preferred: ["Office"], avoid: [], needsCirculationTo: [] },
  Washroom: { zone: "service", preferred: [], avoid: ["Pantry", "Reception"], needsCirculationTo: [] },
  "Server Room": { zone: "service", preferred: [], avoid: ["Reception", "Pantry"], needsCirculationTo: [] },
  Storage: { zone: "service", preferred: [], avoid: [], needsCirculationTo: [] },
  Cafeteria: { zone: "service", preferred: ["Pantry"], avoid: [], needsCirculationTo: [] },
  Parking: { zone: "exterior", preferred: ["Reception"], avoid: [], needsCirculationTo: [], exterior: true },
};

// =====================================================
// BUILD ADJACENCY GRAPH FOR A SPECIFIC ROOM LIST
// Turns the static rules above into a concrete graph for
// this project's actual rooms (handles multiple bedrooms,
// multiple bathrooms, etc. by instance id, not just type)
// =====================================================

export const buildAdjacencyGraph = (rooms) => {
  // rooms: [{ id, type, ... }]

  const graph = {}; // roomId -> { preferredIds: [], avoidIds: [], needsCirculation: bool, zone }

  rooms.forEach((room) => {
    const rules = ADJACENCY_RULES[room.type] || {
      zone: "unclassified",
      preferred: [],
      avoid: [],
      needsCirculationTo: [],
    };

    const preferredIds = rooms
      .filter((other) => other.id !== room.id && rules.preferred.includes(other.type))
      .map((other) => other.id);

    const avoidIds = rooms
      .filter((other) => other.id !== room.id && rules.avoid.includes(other.type))
      .map((other) => other.id);

    const needsCirculationToIds = rooms
      .filter((other) => other.id !== room.id && rules.needsCirculationTo.includes(other.type))
      .map((other) => other.id);

    graph[room.id] = {
      type: room.type,
      zone: rules.zone,
      exterior: !!rules.exterior,
      preferredIds,
      avoidIds,
      needsCirculationToIds,
    };
  });

  return graph;
};