import express from "express";
import userModel from "../models/user.js";
import jwt from "jsonwebtoken";
import { authMiddleware } from "../middleware/auth.js";
import axios from "axios";
import upload from "../middleware/upload.js";
import cloudinary from "../config/cloudinary.js";
import nodemailer from "nodemailer";
import dns from "dns";
dns.setDefaultResultOrder("ipv4first");
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES = process.env.JWT_EXPIRES;

const signToken = (id) =>
  jwt.sign({ id }, JWT_SECRET, { expiresIn: JWT_EXPIRES });

const otpStore = new Map();

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

transporter.verify((error, success) => {
  if (error) {
    console.log(error);
  } else {
    console.log("SMTP READY");
  }
});

router.post("/send-otp", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        error: "Email required",
      });
    }

    const existing = await userModel.findOne({ email });

    if (existing) {
      return res.status(409).json({
        error: "Email already exists",
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    otpStore.set(email, otp);
    console.log("Sending email...");

    resend.emails.send({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "BeserkX OTP Verification",
      html: `
        <h1>${otp}</h1>
        <p>Your OTP is valid for 5 minutes.</p>
      `,
    });
    console.log("Email sent");

    setTimeout(
      () => {
        otpStore.delete(email);
      },
      5 * 60 * 1000,
    );

    res.status(200).json({
      msg: "OTP sent successfully",
    });
  } catch (err) {
    console.log("OTP ERROR:", err);

    res.status(500).json({
      error: err.message,
    });
  }
});

router.post("/forgot-password-otp", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await userModel.findOne({ email });

    if (!user) {
      return res.status(404).json({ error: "user not found" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore.set(email, otp);

    resend.emails.send({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "BeserkX Password Reset",
      html: `
        <div style="padding:30px;background:#0a0a0a;color:white;">
          <h1>Password Reset OTP</h1>
          <h2 style="color:#7a0000;">${otp}</h2>
          <p>Valid for 5 minutes.</p>
        </div>
      `,
    });
    setTimeout(
      () => {
        otpStore.delete(email);
      },
      5 * 60 * 1000,
    );

    res.json({ msg: "Otp Sent" });
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

router.post("/verify-reset-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;

    const cleanOtp = otp.toString().trim();

    const storedOtp = otpStore.get(email);

    if (!storedOtp || storedOtp !== cleanOtp) {
      return res.status(400).json({
        error: "Invalid OTP",
      });
    }

    res.status(200).json({
      success: true,
      msg: "OTP verified",
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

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
    const { name, email, password, otp } = req.body;
    if (!name || !email || !password || !otp)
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
    const storedOtp = otpStore.get(email);

    if (!storedOtp || storedOtp !== otp) {
      return res.status(400).json({
        error: "Invalid or expired OTP",
      });
    }

    otpStore.delete(email);
    const profilePic = imgRes.data[0].url;

    const user = new userModel({
      name,
      email,
      password,
      profilePic,
    });

    const savedUser = await user.save();

    resend.emails.send({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Welcome to BeserkX",
      html: `
<div
      style="
        background: #050505;
        padding: 60px 20px;
        font-family: Arial, sans-serif;
        color: #d4c8c8;
      "
    >
      <div
        style="
          max-width: 600px;
          margin: auto;
          background: #0b0b0f;
          border: 1px solid rgba(120, 0, 0, 0.35);
          border-radius: 24px;
          overflow: hidden;
          box-shadow: 0 0 40px rgba(120, 0, 0, 0.12);
        "
      >
        <div
          style="
            padding: 50px 40px;
            text-align: center;
            border-bottom: 1px solid rgba(120, 0, 0, 0.2);
            background: radial-gradient(
              circle at top,
              rgba(120, 0, 0, 0.15),
              transparent 70%
            );
          "
        >
          <h1
            style="
              margin: 0;
              font-size: 42px;
              letter-spacing: 6px;
              color: rgb(154, 11, 11);
            "
          >
            Berserk<span style="font-size: 50px">X</span>
          </h1>

          <p
            style="
              margin-top: 18px;
              color: #7a0000;
              font-size: 11px;
              letter-spacing: 4px;
              text-transform: uppercase;
            "
          >
            The Struggle Continues
          </p>
        </div>

        <div style="padding: 45px 40px; text-align: center">
          <p
            style="
              color: #999;
              letter-spacing: 3px;
              font-size: 11px;
              text-transform: uppercase;
              margin-bottom: 20px;
            "
          >
            Initiation Complete
          </p>

          <h2 style="margin: 0; font-size: 30px; color: #d4c8c8">
            THE BRAND ACCEPTS YOU
          </h2>

          <p
            style="
              margin-top: 24px;
              font-size: 16px;
              line-height: 1.8;
              color: #b3b3b3;
            "
          >
            Welcome to <span style="color: #7a0000">BerserkX</span>,
          </p>
          <h1 style="color: #ffffff; font-weight: bold">${name}</h1>

          <p style="color: #7d7d7d; line-height: 1.8; margin-top: 10px">
            Your journey through the battlefield has begun. Every strike, every
            scar, every burden — remembered.
          </p>

          <div
            style="
              margin-top: 40px;
              padding: 24px;
              border: 1px solid rgba(120, 0, 0, 0.25);
              border-radius: 18px;
              background: #070707;
            "
          >
            <p
              style="
                margin: 0;
                font-size: 18px;
                color: #7a0000;
                letter-spacing: 2px;
              "
            >
              ⚔ TRAIN. ASCEND. ENDURE. ⚔
            </p>
          </div>
        </div>

        <div
          style="
            padding: 24px;
            text-align: center;
            border-top: 1px solid rgba(120, 0, 0, 0.15);
            color: #666;
            font-size: 12px;
          "
        >
          Carry the Brand proudly.
        </div>
      </div>
    </div>
`,
    });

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
