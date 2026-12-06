import Contact from "../Models/contact.model.js";

export const sendMessage = async (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ status: false, message: "All fields are required" });
  }
  try {
    const newMsg = await Contact.create({ name, email, message });
    res.status(201).json({
      status: true,
      message: "Message sent successfully!",
      data: newMsg,
    });
  } catch (error) {
    res.status(500).json({ status: false, message: "Error saving message", error: error.message });
  }
};

export const getAllMessages = async (req, res) => {
  try {
    const messages = await Contact.find().sort({ createdAt: -1 });
    res.status(200).json({ status: true, data: messages });
  } catch (error) {
    res.status(500).json({ status: false, message: "Error fetching messages", error: error.message });
  }
};

export const deleteMessage = async (req, res) => {
  try {
    const deleted = await Contact.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ status: false, message: "Message not found" });
    }
    res.status(200).json({ status: true, message: "Message deleted" });
  } catch (error) {
    res.status(500).json({ status: false, message: "Error deleting message", error: error.message });
  }
};
