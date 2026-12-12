const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");
const {
  addPlayer,
  getPlayersByTeam,
  deletePlayer
} = require("../controllers/playerController");

router.post("/", authMiddleware, addPlayer);
router.get("/team/:teamId", getPlayersByTeam);
router.delete("/:id", authMiddleware, deletePlayer);

module.exports = router;
