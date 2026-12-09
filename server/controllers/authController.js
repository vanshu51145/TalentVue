const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { sendPasswordResetEmail } = require("../utils/mailer");

const createResetOtp = () => {
  const otp = String(crypto.randomInt(1000, 10000));
  const otpHash = crypto.createHash("sha256").update(otp).digest("hex");
  return { otp, otpHash };
};

// Register User
const registerUser = async (req, res) => {
  try {
    const rawName = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const rawEmail = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const rawPassword = typeof req.body.password === "string" ? req.body.password : "";

    if (!rawName || !rawEmail || !rawPassword) {
      return res.status(400).json({
        message: "Please fill all fields",
      });
    }

    if (rawName.length < 3) {
      return res.status(400).json({
        message: "Name must contain at least 3 characters.",
      });
    }

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail);
    if (!emailOk) {
      return res.status(400).json({
        message: "Please enter a valid email address.",
      });
    }

    if (rawPassword.length < 6) {
      return res.status(400).json({
        message: "Password must contain at least 6 characters.",
      });
    }

    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    const user = await User.create({
      name: rawName,
      email: rawEmail,
      password: hashedPassword,
    });

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }
    console.error("REGISTER ERROR:", error);
    res.status(500).json({
      message: "Server error. Check MongoDB connection and try again.",
    });
  }
};

// Login User
const loginUser = async (req, res) => {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";

    // Check fields
    if (!email || !password) {
      return res.status(400).json({
        message: "Please enter email and password",
      });
    }

    // Find user
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Compare password
    const isPasswordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Generate JWT
    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    res.status(500).json({
      message: "Server error",
    });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const genericMsg =
      "If an account exists for this email, you’ll receive a 4-digit OTP (check inbox/spam). If email is not configured, the OTP may be shown on screen in development.";

    if (!email) {
      return res.status(400).json({ message: "Please enter your email address." });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(200).json({ message: genericMsg });
    }

    const { otp, otpHash } = createResetOtp();
    user.resetOtpHash = otpHash;
    user.resetOtpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    let emailSent = false;
    try {
      const result = await sendPasswordResetEmail({
        to: user.email,
        otp,
      });
      emailSent = Boolean(result && result.sent);
    } catch (mailErr) {
      console.error("RESET OTP EMAIL SEND FAILED:", mailErr);
    }

    return res.status(200).json({
      message: emailSent ? "OTP sent to your email." : genericMsg,
      devOtp: emailSent ? undefined : otp,
    });
  } catch (error) {
    console.error("FORGOT PASSWORD ERROR:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

const resetPassword = async (req, res) => {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const otp = typeof req.body.otp === "string" ? req.body.otp.trim() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";

    if (!email || !otp || !password) {
      return res.status(400).json({ message: "Email, OTP and new password are required." });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters." });
    }

    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");
    const user = await User.findOne({ email });

    if (!user || !user.resetOtpHash || !user.resetOtpExpires) {
      return res.status(400).json({
        message: "No active OTP found. Please request a new OTP.",
      });
    }

    if (new Date(user.resetOtpExpires).getTime() <= Date.now()) {
      return res.status(400).json({
        message: "OTP expired. Please request a new OTP.",
      });
    }

    if (user.resetOtpHash !== otpHash) {
      return res.status(400).json({
        message: "Incorrect OTP. Please check the code and try again.",
      });
    }

    user.password = await bcrypt.hash(password, 10);
    user.resetOtpHash = null;
    user.resetOtpExpires = null;
    await user.save();

    return res.status(200).json({ message: "Password updated. You can now login." });
  } catch (error) {
    console.error("RESET PASSWORD ERROR:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  registerUser,
  loginUser,
  forgotPassword,
  resetPassword,
};