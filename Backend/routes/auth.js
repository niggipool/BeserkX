import express from "express";
import userModel from "../models/user.js";
import jwt from "jsonwebtoken";
import { authMiddleware } from "../middleware/auth.js";
import axios from "axios";
import upload from "../middleware/upload.js";
import cloudinary from "../config/cloudinary.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES = process.env.JWT_EXPIRES;

const signToken = (id) =>
  jwt.sign({ id }, JWT_SECRET, { expiresIn: JWT_EXPIRES });

router.post("/reset-password", async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    const storedOtp = otpStore.get(email);

    const cleanOtp = otp.toString().trim();

    if (!storedOtp || storedOtp !== cleanOtp) {
      return res.status(400).json({
        error: "Invalid or expired OTP",
      });
    }

    const user = await userModel.findOne({ email });

    if (!user) {
      return res.status(404).json({
        error: "User not found",
      });
    }

    user.password = newPassword;

    await user.save();

    otpStore.delete(email);

    res.json({
      msg: "Password reset successful",
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

// signup route
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res
        .status(400)
        .json({ error: "Name, email, and password are required" });

    const existing = await userModel.findOne({ email });
    if (existing) {
      return res.status(409).json({ error: "Email already in use" });
    }
    const imgRes = await axios.get(
      "https://api.thecatapi.com/v1/images/search",
    );

    const profilePic = imgRes.data[0].url;

    const user = new userModel({
      name,
      email,
      password,
      profilePic,
    });

    const savedUser = await user.save();

    const token = signToken(savedUser._id);

    res.status(201).json({ token, user: savedUser });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/me", authMiddleware, (req, res) => {
  res.json({ user: req.user });
});

router.post("/signin", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: "Email and password required" });
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: "Invalid user" });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(400).json({ msg: "Invalid user" });
    }

    const token = signToken(user._id);
    res.status(200).json({ token, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch("/body-stats", authMiddleware, async (req, res) => {
  try {
    const { weight, height, age, sex, activityLevel, goal } = req.body;

    const user = await userModel.findById(req.user._id || req.user.id);

    if (!user) {
      return res.status(404).json({
        error: "User not found",
      });
    }

    user.weight = weight;
    user.height = height;
    user.age = age;
    user.sex = sex;
    user.activityLevel = activityLevel;
    user.goal = goal;

    user.bodyProfileCompleted = true;

    await user.save();

    res.status(200).json({
      msg: "Body stats updated",
      user,
    });
  } catch (err) {
    console.log("BODY STATS ERROR:");
    console.log(err);

    res.status(500).json({
      error: err.message,
    });
  }
});

router.put(
  "/update-profile",
  authMiddleware,
  upload.single("profilePic"),
  async (req, res) => {
    try {
      const user = await userModel.findById(req.user._id || req.user.id);

      if (!user) {
        return res.status(404).json({
          error: "User not found",
        });
      }

      // UPDATE NAME
      if (req.body.name) {
        user.name = req.body.name;
      }

      // IMAGE UPLOAD
      if (req.file) {
        const base64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

        const uploadedImage = await cloudinary.uploader.upload(base64, {
          folder: "berserkx-profile",
        });

        user.profilePic = uploadedImage.secure_url;
      }

      await user.save();

      res.status(200).json({
        msg: "Profile updated successfully",
        user,
      });
    } catch (err) {
      console.log(err);

      res.status(500).json({
        error: err.message,
      });
    }
  },
);

router.put("/change-password", authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        error: "All fields are required",
      });
    }

    const user = await userModel.findById(req.user._id);

    const isMatch = await user.matchPassword(currentPassword);

    if (!isMatch) {
      return res.status(400).json({
        error: "Current password is incorrect",
      });
    }

    user.password = newPassword;

    await user.save();

    res.status(200).json({
      msg: "Password changed successfully",
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

export default router;
