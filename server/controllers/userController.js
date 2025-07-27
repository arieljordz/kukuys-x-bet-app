import User from "../models/User.js";

// GET: Get user details by ID
export const getUserProfile = async (req, res) => {
  try {
    console.log("User ID from token:", req.user._id); // Check if this is correct

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      _id: user._id,
      name: user.name,
      username: user.username,
      email: user.email,
      picture: user.picture,
      role: user.role,
      phone: user.phone,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};


// PUT: Update user profile
export const updateUserProfile = async (req, res) => {
  try {
    const userId = req.user._id; // Comes from auth middleware
    const { name, username, email, phone } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { name, username, email, phone },
      { new: true, runValidators: true }
    ).select("-password");

    if (!updatedUser) return res.status(404).json({ message: "User not found" });

    res.status(200).json(updatedUser);
  } catch (error) {
    console.error("Error updating user profile:", error);
    res.status(500).json({ message: "Server error" });
  }
};
