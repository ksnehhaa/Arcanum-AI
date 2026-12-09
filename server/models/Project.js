// server/models/Project.js
import mongoose from "mongoose";

const versionSchema = new mongoose.Schema(
  {
    version: { type: Number, required: true },
    label: { type: String, default: "" },
    spec: { type: mongoose.Schema.Types.Mixed, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, trim: true, maxlength: 120, default: "Untitled project" },

    // What the user typed into the configuration form.
    formData: { type: mongoose.Schema.Types.Mixed, default: {} },

    // The plan itself: rooms (type, size, floor, position). Walls/doors/windows
    // are rebuilt from this when the project is opened.
    spec: { type: mongoose.Schema.Types.Mixed, required: true },
    version: { type: Number, default: 1 },
    history: { type: [versionSchema], default: [] },

    // Dashboard tabs: Ongoing / Completed / Favourites.
    status: { type: String, enum: ["Ongoing", "Completed"], default: "Ongoing" },
    favourite: { type: Boolean, default: false },

    // Denormalised for the dashboard cards.
    summary: {
      designType: String,
      floors: Number,
      roomCount: Number,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Project", projectSchema);