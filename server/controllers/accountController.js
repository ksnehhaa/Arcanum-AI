// server/controllers/accountController.js
import User from "../models/User.js";
import Project from "../models/Project.js";

const publicUser = (u) => ({
  id: u._id,
  username: u.username,
  email: u.email,
  authProvider: u.authProvider,
  avatar: u.avatar,
  memberSince: u.createdAt,
});

const serverError = (res, err, message) => {
  console.error(message, err);
  res.status(500).json({ success: false, message });
};

export const getAccountSummary = async (req, res) => {
  try {
    const projectCount = await Project.countDocuments({ user: req.user._id });
    res.json({ success: true, account: { ...publicUser(req.user), projectCount } });
  } catch (err) {
    serverError(res, err, "Could not load account");
  }
};

export const updateProfile = async (req, res) => {
  try {
    const username = String(req.body.username ?? "").replace(/\s+/g, " ").trim();

    if (username.length < 3 || username.length > 30) {
      return res.status(400).json({ success: false, message: "Username must be 3 to 30 characters" });
    }

    const user = await User.findByIdAndUpdate(req.user._id, { username }, { new: true, runValidators: true }).select(
      "-password"
    );

    res.json({ success: true, user: publicUser(user) });
  } catch (err) {
    serverError(res, err, "Could not update profile");
  }
};

// Everything the user owns, as one downloadable JSON document.
export const exportData = async (req, res) => {
  try {
    const projects = await Project.find({ user: req.user._id }).sort({ createdAt: 1 }).lean();

    res.json({
      success: true,
      export: {
        exportedAt: new Date().toISOString(),
        account: { username: req.user.username, email: req.user.email, memberSince: req.user.createdAt },
        projects: projects.map(({ _id, __v, user, ...rest }) => ({ id: _id, ...rest })),
      },
    });
  } catch (err) {
    serverError(res, err, "Could not export data");
  }
};

export const deleteAccount = async (req, res) => {
  try {
    if (req.body?.confirm !== "DELETE") {
      return res.status(400).json({ success: false, message: 'Send { "confirm": "DELETE" } to delete your account' });
    }

    await Project.deleteMany({ user: req.user._id });
    await User.deleteOne({ _id: req.user._id });

    res.json({ success: true });
  } catch (err) {
    serverError(res, err, "Could not delete account");
  }
};