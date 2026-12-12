const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const {
  createMatch,
  getMatchesByTournament,
  updateMatch,
  deleteMatch
} = require("../controllers/matchController");

router.post("/", authMiddleware, roleMiddleware("admin"), createMatch);
router.get("/tournament/:tournamentId", getMatchesByTournament);
router.patch("/:id", authMiddleware, roleMiddleware("admin"), updateMatch);
router.delete("/:id", authMiddleware, roleMiddleware("admin"), deleteMatch);

module.exports = router;
