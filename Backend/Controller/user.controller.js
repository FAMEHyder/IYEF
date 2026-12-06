import { User, Marksheet, Registration } from "../Models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const Register = async (req, res) => {
  const { fullName, dob, Class, address, userName, email, password } = req.body;

  try {
    if (!fullName || !dob || !Class || !address || !userName || !email || !password) {
      return res.status(400).json({
        status: false,
        message: "All fields are required",
      });
    }

    const existingUser = await User.findOne({
      $or: [{ userName: userName.trim() }, { email: email.trim() }],
    });
    if (existingUser) {
      return res.status(409).json({
        status: false,
        message:
          existingUser.userName === userName.trim()
            ? "Username already exists"
            : "Email already registered",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({
      fullName,
      dob,
      Class,
      address,
      userName: userName.trim(),
      email: email.trim(),
      password: hashedPassword,
    });

    await user.save();
    const { password: _, ...userData } = user._doc;

    res.status(201).json({
      status: true,
      message: "Account created successfully",
      data: userData,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      status: false,
      message: "Error creating user",
      err: error.message,
    });
  }
};

export default Register;

export const login = async (req, res) => {
  const { userName, password: rawPassword } = req.body;
  try {
    const user = await User.findOne({ userName: userName?.trim() })
      .populate("Registration")
      .populate("Marksheet");

    if (!user) {
      return res.status(401).json({
        status: false,
        message: "Username does not exist",
      });
    }

    const isMatch = await bcrypt.compare(rawPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({
        status: false,
        message: "Invalid password",
      });
    }

    const payload = { userId: user._id };
    const token = jwt.sign(payload, process.env.JWT_SECRET || "iyef_fallback_secret");
    const { password, ...userData } = user._doc;

    res.cookie("acccess", token, { httpOnly: false });
    res.status(200).json({
      status: true,
      message: `Login successfully with ${user.userName}`,
      userData,
      token,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: "Server error",
      err: error.message,
    });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .populate("Registration")
      .populate("Marksheet");

    return res.status(200).json({
      status: 200,
      message: "Users retrieved successfully",
      data: users || [],
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: false,
      message: "Error retrieving users",
      err: error.message,
    });
  }
};

export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id)
      .select("-password")
      .populate("Registration")
      .populate("Marksheet");

    if (!user) {
      return res.status(404).json({
        status: 404,
        message: "User not found",
      });
    }

    return res.status(200).json({
      status: 200,
      message: "User retrieved successfully",
      data: user,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Error retrieving user",
      err: error.message,
    });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ status: false, message: "User not found" });
    }

    if (Array.isArray(user.Registration) && user.Registration.length > 0) {
      await Registration.deleteMany({ _id: { $in: user.Registration } });
    }
    if (Array.isArray(user.Marksheet) && user.Marksheet.length > 0) {
      await Marksheet.deleteMany({ _id: { $in: user.Marksheet } });
    }

    await User.findByIdAndDelete(id);
    return res.status(200).json({ status: true, message: "User deleted successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: false, message: "Error deleting user", err: error.message });
  }
};

export const createMarksheet = async (req, res) => {
  try {
    const {
      rollno,
      examinationYear,
      Subject1,
      Subject2,
      Subject3,
      Subject4,
      Subject5,
      mathScience,
      biology,
      physics,
      chemistry,
      english,
      mathArts,
      generalScience,
      pakStd,
      urdu,
    } = req.body;

    const userId = req.params.userId;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const newMarksheet = new Marksheet({
      rollno,
      examinationYear,
      Subject1,
      Subject2,
      Subject3,
      Subject4,
      Subject5,
      mathScience,
      biology,
      physics,
      chemistry,
      english,
      mathArts,
      generalScience,
      pakStd,
      urdu,
    });

    const savedMarksheet = await newMarksheet.save();
    user.Marksheet.push(savedMarksheet._id);
    await user.save();

    res.status(201).json({
      status: true,
      message: "Marksheet created and associated with user",
      marksheet: savedMarksheet,
    });
  } catch (error) {
    res.status(500).json({ message: "Error creating marksheet", error: error.message });
  }
};

export const Createform = async (req, res) => {
  const {
    userId,
    fullName,
    fatherName,
    phoneNumber,
    cnic,
    gender,
    address,
    Class,
    institution,
    field,
    guardianName,
    relationship,
    guardianPhoneNumber,
  } = req.body;

  try {
    if (
      !userId ||
      !fullName ||
      !fatherName ||
      !phoneNumber ||
      !cnic ||
      !gender ||
      !address ||
      !Class ||
      !institution ||
      !field ||
      !guardianName ||
      !relationship ||
      !guardianPhoneNumber
    ) {
      return res.status(400).json({
        status: "fail",
        message: "All fields are required",
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        status: "fail",
        message: "User not found",
      });
    }

    let images = [];
    if (req.files && req.files.length > 0) {
      images = req.files.map((file) => file.path.replace(/\\/g, "/"));
    }

    const form = new Registration({
      fullName,
      fatherName,
      phoneNumber,
      cnic,
      gender,
      address,
      Class,
      institution,
      field,
      guardianName,
      relationship,
      guardianPhoneNumber,
      images,
    });

    await form.save();

    if (!Array.isArray(user.Registration)) {
      user.Registration = [];
    }
    user.Registration.push(form._id);
    await user.save();

    const updatedUser = await User.findById(userId)
      .select("-password")
      .populate("Registration")
      .populate("Marksheet");

    res.status(201).json({
      status: "success",
      message: "Form created and user updated successfully",
      data: {
        form,
        user: updatedUser,
      },
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const getMarksheetById = async (req, res) => {
  const { marksheetId } = req.params;
  try {
    const marksheet = await Marksheet.findById(marksheetId);
    if (!marksheet) {
      return res.status(404).json({ message: "Marksheet not found" });
    }
    res.status(200).json(marksheet);
  } catch (error) {
    res.status(500).json({ message: "Server error while fetching marksheet" });
  }
};

export const lookupMarksheet = async (req, res) => {
  const { rollno, examinationYear } = req.query;
  try {
    if (!rollno || !examinationYear) {
      return res.status(400).json({ message: "rollno and examinationYear are required" });
    }

    const marksheet = await Marksheet.findOne({
      rollno: Number(rollno),
      examinationYear: Number(examinationYear),
    });

    if (!marksheet) {
      return res.status(404).json({ message: "No marksheet found for the provided Roll No and Examination Year" });
    }

    const student = await User.findOne({ Marksheet: marksheet._id })
      .select("-password")
      .populate("Registration");

    res.status(200).json({
      marksheet,
      student,
      registration: student?.Registration?.[student.Registration.length - 1] || null,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error while looking up marksheet", error: error.message });
  }
};

export const getRegistrationById = async (req, res) => {
  const { registrationId } = req.params;
  try {
    const registration = await Registration.findById(registrationId);
    if (!registration) {
      return res.status(404).json({ message: "Registration not found" });
    }
    res.status(200).json(registration);
  } catch (error) {
    res.status(500).json({ message: "Server error while fetching registration" });
  }
};
