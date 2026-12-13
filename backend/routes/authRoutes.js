
const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  getMyProfile,
  updateMyProfile
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

// Register customer
router.post("/register", registerUser);

// Login customer
router.post("/login", loginUser);

// Get logged-in customer profile
router.get("/me", protect, getMyProfile);

// Update logged-in customer profile
router.put("/me", protect, updateMyProfile);

module.exports = router;
