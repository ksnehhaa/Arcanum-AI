import { generateFloorPlan, generatePlanFromRooms } from "../services/floorPlanner.js";
import { applyEdit } from "../planner/editPlan.js";

export const generateArchitecture = async (req, res) => {
  try {
    console.log("Received Project Data:", req.body);

    const { rooms, walls, spec, version, meta } = await generateFloorPlan(req.body);

    res.json({
      success: true,
      rooms,
      walls,
      spec,
      version,
      meta,
    });
  } catch (error) {
    console.error("Floor Plan Generation Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const editArchitecture = async (req, res) => {
  try {
    const { spec, instruction, version } = req.body;

    if (!spec || !instruction || !String(instruction).trim()) {
      return res.status(400).json({
        success: false,
        message: "Both a plan spec and an edit instruction are required.",
      });
    }

    const edit = await applyEdit(spec, instruction);

    if (edit.changes.length === 0) {
      return res.json({
        success: true,
        unchanged: true,
        spec: edit.spec,
        version: Number(version) || 1,
        message:
          "I couldn't find a change to make. Try something like \"add a garage\", \"remove the gym\", or \"make the kitchen bigger\".",
      });
    }

    const plan = generatePlanFromRooms(edit.spec.rooms);

    res.json({
      success: true,
      rooms: plan.rooms,
      walls: plan.walls,
      spec: edit.spec,
      version: (Number(version) || 1) + 1,
      changes: edit.changes,
      message: `Done: ${edit.changes.join(", ")}.`,
      meta: {
        editMethod: edit.method,
        validation: plan.validation,
        unreachableRoomIds: plan.unreachableRoomIds,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};