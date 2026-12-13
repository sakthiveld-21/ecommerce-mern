
const User = require("../models/user");
const jwt = require("jsonwebtoken");

const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// Register new customer
const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      message: "Please fill in all fields."
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      message: "Password must contain at least 6 characters."
    });
  }

  const existingUser = await User.findOne({
    email: email.toLowerCase().trim()
  });

  if (existingUser) {
    return res.status(400).json({
      message: "Email is already registered."
    });
  }

  const user = await User.create({
    name,
    email,
    password
  });

  res.status(201).json({
    message: "Registration successful.",
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    },
    token: generateToken(user._id)
  });
};

// Login customer
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Please enter email and password."
    });
  }

  const user = await User.findOne({
    email: email.toLowerCase().trim()
  });

  if (user && await user.comparePassword(password)) {
    return res.json({
      message: "Login successful.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      token: generateToken(user._id)
    });
  }

  res.status(401).json({
    message: "Invalid email or password."
  });
};

// Get logged-in customer profile
const getMyProfile = async (req, res) => {
  const user = await User.findById(req.user._id).select("-password");

  if (!user) {
    return res.status(404).json({
      message: "User not found."
    });
  }

  res.json({ user });
};

// Update logged-in customer profile
const updateMyProfile = async (req, res) => {
  const { name, currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id);

  if (!user) {
    return res.status(404).json({
      message: "User not found."
    });
  }

  if (name !== undefined) {
    if (!name.trim()) {
      return res.status(400).json({
        message: "Name cannot be empty."
      });
    }

    user.name = name.trim();
  }

  if (newPassword) {
    if (!currentPassword) {
      return res.status(400).json({
        message: "Please enter your current password."
      });
    }

    if (!(await user.comparePassword(currentPassword))) {
      return res.status(400).json({
        message: "Current password is incorrect."
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: "New password must contain at least 6 characters."
      });
    }

    user.password = newPassword;
  }

  await user.save();

  res.json({
    message: "Profile updated successfully.",
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
};

module.exports = {
  registerUser,
  loginUser,
  getMyProfile,
  updateMyProfile
};
