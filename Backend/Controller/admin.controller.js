import Admin from "../Models/admin.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const Register = async (req, res) => {
  const { fullName, address, userName, email, password } = req.body;

  try {
    if (!fullName || !address || !userName || !email || !password) {
      return res.status(400).json({ status: false, message: "All fields are required" });
    }

    const existing = await Admin.findOne({
      $or: [{ userName: userName.trim() }, { email: email.trim() }],
    });
    if (existing) {
      return res.status(409).json({
        status: false,
        message: "Admin username or email already exists",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const admin = new Admin({
      fullName,
      address,
      userName: userName.trim(),
      email: email.trim(),
      password: hashedPassword,
    });

    await admin.save();
    const { password: _, ...adminData } = admin._doc;

    res.status(201).json({
      status: true,
      message: "Admin created successfully",
      data: adminData,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      status: false,
      message: "Error creating admin",
      err: error.message,
    });
  }
};

export default Register;

export const login = async (req, res) => {
  const { userName, password } = req.body;

  try {
    const admin = await Admin.findOne({ userName: userName?.trim() });

    if (!admin) {
      return res.status(401).json({
        status: false,
        message: "Admin username does not exist",
      });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({
        status: false,
        message: "Invalid password",
      });
    }

    const payload = { adminId: admin._id };
    const token = jwt.sign(payload, process.env.JWT_SECRET || "iyef_fallback_secret");
    const { password: _, ...userData } = admin._doc;

    res.cookie("access", token, { httpOnly: true });

    res.status(200).json({
      status: true,
      message: `Login successfully with ${admin.userName}`,
      userData,
      token,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      status: false,
      message: "Server error",
      error: error.message,
    });
  }
};

export const getAdminById = async (req, res) => {
  try {
    const admin = await Admin.findById(req.params.id).select("-password");
    if (!admin) {
      return res.status(404).json({ status: false, message: "Admin not found" });
    }
    res.status(200).json({ status: true, data: admin });
  } catch (error) {
    res.status(500).json({ status: false, message: "Error fetching admin", error: error.message });
  }
};
