// server/planner/layoutEngine.js

export const generateLayout = (rooms) => {

  const roomWidth = 180;
  const roomHeight = 130;

  const gap = 20;

  let x = 40;
  let y = 40;

  const layout = [];

  rooms.forEach((room, index) => {

    layout.push({

      id: index + 1,

      type: room,

      x,

      y,

      width: roomWidth,

      height: roomHeight,

      floor: 1,

      doors: [],

      windows: [],

      connectedTo: []

    });

    x += roomWidth + gap;

    if ((index + 1) % 3 === 0) {

      x = 40;

      y += roomHeight + gap;

    }

  });

  return layout;

};