// server/planner/roomSelection.js

/*
  Turns extracted requirements (from requirementExtraction.js or
  aiRequirementExtraction.js) into a concrete list of room instances
  with real dimensions — replacing floorPlanner.js's old hardcoded
  addRoom() calls.
*/

// =====================================================
// BASE DIMENSIONS PER ROOM TYPE (at a reference area of 1500 sqft)
// =====================================================

export const BASE_DIMENSIONS = {
  "Living Room": [220, 160],
  "Dining Room": [170, 140],
  Kitchen: [150, 130],
  "Master Bedroom": [200, 170],
  Bedroom: [180, 150],
  "Guest Bedroom": [180, 150],
  Bathroom: [110, 100],
  Staircase: [120, 120],
  Garage: [220, 150],
  Garden: [260, 180],
  "Swimming Pool": [280, 180],
  "Home Office": [180, 150],
  Gym: [180, 150],
  Balcony: [250, 70],
  Terrace: [300, 180],
  "Store Room": [100, 100],
  Laundry: [120, 100],

  // Commercial
  Reception: [220, 150],
  "Waiting Area": [180, 140],
  Office: [180, 150],
  "Conference Room": [220, 170],
  "Meeting Room": [180, 150],
  "Manager Cabin": [180, 150],
  Pantry: [120, 100],
  Washroom: [100, 100],
  "Server Room": [150, 120],
  Storage: [150, 120],
  Cafeteria: [250, 170],
  Parking: [300, 220],
};

const REFERENCE_AREA = 1500;

// Scale room size modestly with land area — capped so rooms don't become
// absurdly huge or tiny. sqrt scaling keeps growth proportional but gentle.
const scaleFactorForArea = (area) => {
  const raw = Math.sqrt(area / REFERENCE_AREA);
  return Math.min(Math.max(raw, 0.8), 1.3); // clamp between 80% and 130%
};

export const getDimensions = (type, area) => {
  const base = BASE_DIMENSIONS[type] || [150, 130]; // fallback for unknown types
  const scale = scaleFactorForArea(area);
  return {
    width: Math.round(base[0] * scale),
    height: Math.round(base[1] * scale),
  };
};

// =====================================================
// MAIN SELECTION
// =====================================================

export const selectRooms = (requirements) => {
  const { designType, area, floors, explicitCounts, features } = requirements;

  const rooms = [];
  let nextId = 1;

  const addRoom = (type) => {
    const { width, height } = getDimensions(type, area);
    rooms.push({
      id: nextId++,
      type,
      width,
      height,
      floor: 1,
      doors: [],
      windows: [],
      connectedTo: [],
    });
  };

  if (designType === "Residential") {
    const CORE_TYPES = ["Living Room", "Dining Room", "Kitchen"];
    CORE_TYPES.forEach(addRoom);

    addRoom("Master Bedroom");

    const bedroomCount = explicitCounts.Bedroom || 2;
    for (let i = 1; i < bedroomCount; i++) {
      addRoom("Bedroom");
    }

    // Guest Bedroom is a separate optional feature — only add if requested
    // AND not already covered by the bedroom count logic above.
    if (features["Guest Bedroom"]?.requested) {
      addRoom("Guest Bedroom");
    }

    const bathroomCount = explicitCounts.Bathroom || 1;
    for (let i = 0; i < bathroomCount; i++) {
      addRoom("Bathroom");
    }

    // Staircase is structural, not a "feature" — driven by floor count,
    // regardless of whether the user mentioned it.
    if (floors > 1) {
      addRoom("Staircase");
    }

    // All remaining optional features
    const OPTIONAL_RESIDENTIAL_TYPES = [
      "Garage", "Garden", "Swimming Pool", "Home Office", "Gym",
      "Balcony", "Terrace", "Store Room", "Laundry",
    ];
    OPTIONAL_RESIDENTIAL_TYPES.forEach((type) => {
      if (features[type]?.requested) {
        addRoom(type);
      }
    });
  } else {
    // Commercial
    const CORE_COMMERCIAL_TYPES = ["Reception", "Waiting Area", "Office", "Pantry", "Washroom"];
    CORE_COMMERCIAL_TYPES.forEach(addRoom);

    if (area > 2200) {
      addRoom("Manager Cabin");
    }

    const OPTIONAL_COMMERCIAL_TYPES = [
      "Conference Room", "Meeting Room", "Server Room",
      "Storage", "Cafeteria", "Parking",
    ];
    OPTIONAL_COMMERCIAL_TYPES.forEach((type) => {
      if (features[type]?.requested) {
        addRoom(type);
      }
    });
  }

  return rooms;
};