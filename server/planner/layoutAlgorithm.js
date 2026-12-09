// planner/layoutAlgorithm.js

/*
  Arcanum AI - Architectural Room Layout

  Goal:
  - Create a connected residential floor plan
  - Interior rooms share walls
  - Living / Dining / Kitchen form the public zone
  - Bedrooms form the private zone
  - Bathrooms stay near bedrooms
  - Utility rooms stay away from the main living zone
  - Outdoor spaces stay outside the main house
  - Avoid room overlap
*/

// =====================================================
// CONFIG
// =====================================================

const START_X = 60;
const START_Y = 60;

// Interior rooms should touch.
// We do NOT want card-like gaps between rooms.
const INTERIOR_GAP = 0;

// Outdoor spaces need visual separation.
const OUTDOOR_GAP = 30;

const MAX_HOUSE_WIDTH = 1100;

// =====================================================
// BASIC GEOMETRY
// =====================================================

const overlaps = (a, b, gap = 0) => {
  return !(
    a.x + a.width + gap <= b.x ||
    a.x >= b.x + b.width + gap ||
    a.y + a.height + gap <= b.y ||
    a.y >= b.y + b.height + gap
  );
};

const addRoom = (
  arranged,
  room,
  x,
  y
) => {
  if (!room) return null;

  const newRoom = {
    ...room,
    x,
    y,
  };

  arranged.push(newRoom);

  return newRoom;
};

// =====================================================
// FIND ROOM TYPES
// =====================================================

const getFirst = (rooms, type) => {
  return rooms.find(
    (room) => room.type === type
  );
};

const getAll = (rooms, type) => {
  return rooms.filter(
    (room) => room.type === type
  );
};

// =====================================================
// RESIDENTIAL LAYOUT
// =====================================================

const arrangeResidential = (rooms) => {
  const arranged = [];

  // ---------------------------------------------------
  // MAIN ROOMS
  // ---------------------------------------------------

  const living = getFirst(
    rooms,
    "Living Room"
  );

  const dining = getFirst(
    rooms,
    "Dining Room"
  );

  const kitchen = getFirst(
    rooms,
    "Kitchen"
  );

  // ---------------------------------------------------
  // BEDROOMS
  // ---------------------------------------------------

  const master = getFirst(
    rooms,
    "Master Bedroom"
  );

  const bedrooms = getAll(
    rooms,
    "Bedroom"
  );

  // ---------------------------------------------------
  // BATHROOMS
  // ---------------------------------------------------

  const bathrooms = getAll(
    rooms,
    "Bathroom"
  );

  // ---------------------------------------------------
  // MAIN PUBLIC ZONE
  //
  // ┌────────────┬────────────┬────────────┐
  // │   LIVING   │   DINING   │  KITCHEN   │
  // └────────────┴────────────┴────────────┘
  // ---------------------------------------------------

  let publicX = START_X;

  const publicY = START_Y;

  if (living) {
    addRoom(
      arranged,
      living,
      publicX,
      publicY
    );

    publicX += living.width;
  }

  if (dining) {
    addRoom(
      arranged,
      dining,
      publicX,
      publicY
    );

    publicX += dining.width;
  }

  if (kitchen) {
    addRoom(
      arranged,
      kitchen,
      publicX,
      publicY
    );

    publicX += kitchen.width;
  }

  // ---------------------------------------------------
  // PRIVATE ZONE
  //
  // ┌──────────────┬──────────────┬──────────────┐
  // │ MASTER BED   │ BEDROOM      │ BEDROOM      │
  // └──────────────┴──────────────┴──────────────┘
  // ---------------------------------------------------

  const privateY =
    publicY +
    Math.max(
      living?.height || 0,
      dining?.height || 0,
      kitchen?.height || 0
    );

  let privateX = START_X;

  if (master) {
    addRoom(
      arranged,
      master,
      privateX,
      privateY
    );

    privateX += master.width;
  }

  bedrooms.forEach((room) => {

    if (
      privateX + room.width >
      MAX_HOUSE_WIDTH
    ) {
      privateX = START_X;
    }

    addRoom(
      arranged,
      room,
      privateX,
      privateY
    );

    privateX += room.width;
  });

  // ---------------------------------------------------
  // BATHROOM ZONE
  //
  // Bathrooms are placed BELOW / BESIDE bedrooms.
  // ---------------------------------------------------

  const bedroomBottom =
    privateY +
    Math.max(
      master?.height || 0,
      ...bedrooms.map(
        (room) => room.height
      ),
      0
    );

  let bathroomX = START_X;

  bathrooms.forEach((room) => {

    if (
      bathroomX + room.width >
      MAX_HOUSE_WIDTH
    ) {
      bathroomX = START_X;
    }

    addRoom(
      arranged,
      room,
      bathroomX,
      bedroomBottom
    );

    bathroomX += room.width;
  });

  // ---------------------------------------------------
  // STAIRCASE
  // ---------------------------------------------------

  const staircase = getFirst(
    rooms,
    "Staircase"
  );

  if (staircase) {

    const stairX =
      Math.max(
        publicX,
        START_X
      );

    addRoom(
      arranged,
      staircase,
      stairX,
      privateY
    );
  }

  // ---------------------------------------------------
  // SERVICE / UTILITY ROOMS
  // ---------------------------------------------------

  const utilityTypes = [
    "Laundry",
    "Store Room",
    "Home Office",
    "Gym",
  ];

  const utilities = [];

  utilityTypes.forEach((type) => {
    utilities.push(
      ...getAll(rooms, type)
    );
  });

  const utilityStartY =
    bedroomBottom +
    Math.max(
      ...bathrooms.map(
        (room) => room.height
      ),
      0
    );

  let utilityX = START_X;

  utilities.forEach((room) => {

    if (
      utilityX + room.width >
      MAX_HOUSE_WIDTH
    ) {
      utilityX = START_X;
    }

    addRoom(
      arranged,
      room,
      utilityX,
      utilityStartY
    );

    utilityX += room.width;
  });

  // ---------------------------------------------------
  // OUTDOOR SPACES
  //
  // These are deliberately separated from
  // the main building.
  // ---------------------------------------------------

  const outdoorTypes = [
    "Garage",
    "Garden",
    "Swimming Pool",
    "Terrace",
    "Balcony",
  ];

  const outdoorRooms = [];

  outdoorTypes.forEach((type) => {
    outdoorRooms.push(
      ...getAll(rooms, type)
    );
  });

  const houseBottom =
    Math.max(
      ...arranged.map(
        (room) =>
          room.y + room.height
      ),
      START_Y
    );

  let outdoorX = START_X;

  let outdoorY =
    houseBottom +
    OUTDOOR_GAP;

  outdoorRooms.forEach((room) => {

    if (
      outdoorX + room.width >
      MAX_HOUSE_WIDTH
    ) {
      outdoorX = START_X;

      outdoorY +=
        room.height +
        OUTDOOR_GAP;
    }

    addRoom(
      arranged,
      room,
      outdoorX,
      outdoorY
    );

    outdoorX +=
      room.width +
      OUTDOOR_GAP;
  });

  return arranged;
};

// =====================================================
// COMMERCIAL LAYOUT
// =====================================================

const arrangeCommercial = (rooms) => {

  const arranged = [];

  const order = [
    "Reception",
    "Waiting Area",
    "Office",
    "Conference Room",
    "Meeting Room",
    "Manager Cabin",
    "Pantry",
    "Washroom",
    "Server Room",
    "Storage",
    "Cafeteria",
  ];

  let x = START_X;
  let y = START_Y;

  let rowHeight = 0;

  order.forEach((type) => {

    const matchingRooms =
      getAll(rooms, type);

    matchingRooms.forEach((room) => {

      if (
        x + room.width >
        MAX_HOUSE_WIDTH
      ) {

        x = START_X;

        y +=
          rowHeight;

        rowHeight = 0;
      }

      addRoom(
        arranged,
        room,
        x,
        y
      );

      x += room.width;

      rowHeight =
        Math.max(
          rowHeight,
          room.height
        );
    });
  });

  // ---------------------------------------------------
  // PARKING
  // ---------------------------------------------------

  const parking =
    getAll(
      rooms,
      "Parking"
    );

  const buildingBottom =
    Math.max(
      ...arranged.map(
        (room) =>
          room.y + room.height
      ),
      START_Y
    );

  let parkingX = START_X;

  const parkingY =
    buildingBottom +
    OUTDOOR_GAP;

  parking.forEach((room) => {

    addRoom(
      arranged,
      room,
      parkingX,
      parkingY
    );

    parkingX +=
      room.width +
      OUTDOOR_GAP;
  });

  return arranged;
};

// =====================================================
// MAIN EXPORT
// =====================================================

export const arrangeRooms = (rooms) => {

  if (
    !rooms ||
    rooms.length === 0
  ) {
    return [];
  }

  const residentialTypes = [
    "Living Room",
    "Dining Room",
    "Kitchen",
    "Master Bedroom",
    "Bedroom",
    "Bathroom",
    "Staircase",
    "Garage",
    "Garden",
    "Swimming Pool",
    "Home Office",
    "Gym",
    "Balcony",
    "Terrace",
    "Store Room",
    "Laundry",
  ];

  const isResidential =
    rooms.some((room) =>
      residentialTypes.includes(
        room.type
      )
    );

  if (isResidential) {
    return arrangeResidential(
      rooms
    );
  }

  return arrangeCommercial(
    rooms
  );
};