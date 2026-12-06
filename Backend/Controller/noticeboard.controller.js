import Notice from "../Models/noticeboard.model.js";

export const addNotice = async (req, res) => {
  const { title, description, date } = req.body;

  if (!title || !description || !date) {
    return res.status(400).json({ status: false, message: "All fields are required" });
  }

  try {
    const newNotice = new Notice({ title, description, date });
    await newNotice.save();
    res.status(201).json({
      status: true,
      message: "Added to notice board successfully",
      data: newNotice,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: "Error adding notice",
      err: error.message,
    });
  }
};

export const getAllNotices = async (req, res) => {
  try {
    const notices = await Notice.find().sort({ date: -1, createdAt: -1 });
    res.status(200).json(notices);
  } catch (error) {
    res.status(500).json({ message: "Error fetching notices", error: error.message });
  }
};

export const deleteNoticeById = async (req, res) => {
  try {
    const deleted = await Notice.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ status: false, message: "Notice not found" });
    }
    res.status(200).json({ status: true, message: "Notice deleted successfully" });
  } catch (error) {
    res.status(500).json({ status: false, message: "Error deleting notice", error: error.message });
  }
};

export const deleteAllNotices = async (req, res) => {
  try {
    await Notice.deleteMany();
    res.status(200).json({ status: true, message: "All notices have been deleted successfully" });
  } catch (error) {
    res.status(500).json({ status: false, message: "Error deleting notices", error: error.message });
  }
};
