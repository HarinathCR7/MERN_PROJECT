const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");
const {
  createTeam,
  getTeamsByTournament,
  getTeamById,
  deleteTeam
} = require("../controllers/teamController");

router.post("/", authMiddleware, createTeam);
router.get("/tournament/:tournamentId", getTeamsByTournament);
router.get("/:id", getTeamById);
router.delete("/:id", authMiddleware, deleteTeam);

module.exports = router;
