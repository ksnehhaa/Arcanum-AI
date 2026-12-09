// server/controllers/projectController.js
import mongoose from "mongoose";
import Project from "../models/Project.js";
import { sanitizeSpec } from "../planner/editPlan.js";
import * as planner from "../services/floorPlanner.js";
import { cleanFormData, cleanTitle, deriveTitle, summarize } from "../utils/projectHelpers.js";

const MAX_HISTORY = 30;

// Rebuild walls/doors/windows from a saved spec. Works with the multi-floor
// engine (regeneratePlan) and with the original one (generatePlanFromRooms).
const rebuildPlan = (spec) => {
  if (typeof planner.regeneratePlan === "function") return planner.regeneratePlan(spec);
  const plan = planner.generatePlanFromRooms(spec.rooms);
  return { rooms: plan.rooms, walls: plan.walls, spec };
};

const toListItem = (p) => ({
  id: p._id,
  title: p.title,
  summary: p.summary,
  status: p.status || "Ongoing",
  favourite: !!p.favourite,
  version: p.version,
  createdAt: p.createdAt,
  updatedAt: p.updatedAt,
});

const fail = (res, err, fallback) => {
  const badInput = /Invalid plan spec|Unknown room type/.test(err.message);
  if (!badInput) console.error(fallback, err);
  res.status(badInput ? 400 : 500).json({ success: false, message: badInput ? err.message : fallback });
};

// Only ever return a project that belongs to the logged-in user.
const findOwned = async (req) => {
  if (!mongoose.isValidObjectId(req.params.id)) return null;
  return Project.findOne({ _id: req.params.id, user: req.user._id });
};

const notFound = (res) => res.status(404).json({ success: false, message: "Project not found" });

export const listProjects = async (req, res) => {
  try {
    const projects = await Project.find({ user: req.user._id })
      .select("title summary status favourite version createdAt updatedAt")
      .sort({ updatedAt: -1 })
      .lean();

    res.json({ success: true, projects: projects.map(toListItem) });
  } catch (err) {
    fail(res, err, "Could not load projects");
  }
};

export const createProject = async (req, res) => {
  try {
    const spec = sanitizeSpec(req.body.spec);
    const formData = cleanFormData(req.body.formData);
    const version = Math.max(1, Math.round(Number(req.body.version) || 1));

    const project = await Project.create({
      user: req.user._id,
      title: cleanTitle(req.body.title) || deriveTitle(formData, spec),
      formData,
      spec,
      version,
      summary: summarize(spec),
      history: [{ version, label: "Initial plan", spec }],
    });

    res.status(201).json({ success: true, project: toListItem(project) });
  } catch (err) {
    fail(res, err, "Could not save project");
  }
};

export const getProject = async (req, res) => {
  try {
    const project = await findOwned(req);
    if (!project) return notFound(res);

    const plan = rebuildPlan(sanitizeSpec(project.spec));

    res.json({
      success: true,
      project: { ...toListItem(project), formData: project.formData },
      plan: {
        rooms: plan.rooms,
        walls: plan.walls,
        floors: plan.floors, // undefined with the original engine; that's fine
        spec: plan.spec,
        version: project.version,
      },
    });
  } catch (err) {
    fail(res, err, "Could not open project");
  }
};

export const updateProject = async (req, res) => {
  try {
    const project = await findOwned(req);
    if (!project) return notFound(res);

    const { title, formData, spec, version, label, status, favourite } = req.body;

    if (["Ongoing", "Completed"].includes(status)) project.status = status;
    if (typeof favourite === "boolean") project.favourite = favourite;

    if (title !== undefined) {
      const clean = cleanTitle(title);
      if (clean) project.title = clean;
    }

    if (formData) project.formData = cleanFormData(formData);

    if (spec) {
      const clean = sanitizeSpec(spec);
      const nextVersion = Math.max(1, Math.round(Number(version) || project.version));

      project.spec = clean;
      project.summary = summarize(clean);
      project.markModified("spec");

      // A new version number means the plan was edited: keep the earlier state too.
      if (nextVersion !== project.version) {
        project.history.push({ version: nextVersion, label: cleanTitle(label) || "Edited", spec: clean });
        if (project.history.length > MAX_HISTORY) project.history = project.history.slice(-MAX_HISTORY);
        project.version = nextVersion;
      }
    }

    await project.save();
    res.json({ success: true, project: toListItem(project) });
  } catch (err) {
    fail(res, err, "Could not update project");
  }
};

export const deleteProject = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);

    const result = await Project.deleteOne({ _id: req.params.id, user: req.user._id });
    if (result.deletedCount === 0) return notFound(res);

    res.json({ success: true });
  } catch (err) {
    fail(res, err, "Could not delete project");
  }
};