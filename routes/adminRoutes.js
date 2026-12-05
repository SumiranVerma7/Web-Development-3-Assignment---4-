const express = require("express");
const { getDB } = require("../config/db");
const { verifyToken, allowAdmin } = require("../middleware/auth");

const router = express.Router();

router.get("/users", verifyToken, allowAdmin, async (req, res) => {
  try {
    const users = await getDB().collection("users")
      .find({}, { projection: { password: 0 } })
      .toArray();

    res.json({ totalUsers: users.length, users });
  } catch (error) {
    res.status(500).json({ message: "Could not get users" });
  }
});

module.exports = router;