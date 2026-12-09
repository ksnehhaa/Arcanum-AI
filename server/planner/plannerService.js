// server/planner/plannerService.js

import { roomTemplates } from "./roomTemplates.js";

export const getRoomsForProject = (project) => {

  const area = parseInt(project.landSize);

  let size = "Small";

  if (area >= 1200 && area < 2200)
    size = "Medium";

  if (area >= 2200)
    size = "Large";

  const type = project.designType;

  const rooms =
    roomTemplates[type]?.[size] || [];

  return rooms;
};