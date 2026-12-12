const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const {
  createTournament,
  getTournaments,
  getBySport,
  getTournamentById,
  updateTournament,
  deleteTournament
} = require("../controllers/tournamentController");

router.post("/", authMiddleware, roleMiddleware("admin"), createTournament);
router.get("/", getTournaments);
router.get("/sport/:sport", getBySport);
router.get("/:id", getTournamentById);
router.put("/:id", authMiddleware, roleMiddleware("admin"), updateTournament);
router.delete("/:id", authMiddleware, roleMiddleware("admin"), deleteTournament);

module.exports = router;
