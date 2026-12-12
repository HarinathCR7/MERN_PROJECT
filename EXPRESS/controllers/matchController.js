const mongoose = require("mongoose");
const Match = require("../models/Match");
const Team = require("../models/Team");

// CREATE MATCH (ADMIN)
exports.createMatch = async (req, res) => {
  try {
    const { tournament, teamA, teamB, matchDate, venue } = req.body;

    if (!tournament || !teamA || !teamB || !matchDate || !venue) {
      return res.status(400).json({
        message: "All match fields are required"
      });
    }

    if (teamA === teamB) {
      return res.status(400).json({
        message: "Team A and Team B must be different"
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(tournament) ||
      !mongoose.Types.ObjectId.isValid(teamA) ||
      !mongoose.Types.ObjectId.isValid(teamB)
    ) {
      return res.status(400).json({ message: "Invalid tournament or team ID" });
    }

    const [teamAData, teamBData] = await Promise.all([
      Team.findById(teamA),
      Team.findById(teamB)
    ]);

    if (!teamAData || !teamBData) {
      return res.status(404).json({ message: "Team not found" });
    }

    if (
      teamAData.tournament.toString() !== tournament ||
      teamBData.tournament.toString() !== tournament
    ) {
      return res.status(400).json({
        message: "Both teams must belong to the same tournament"
      });
    }

    const match = await Match.create({
      tournament,
      teamA,
      teamB,
      matchDate,
      venue: venue.trim()
    });

    res.status(201).json({
      message: "Match scheduled successfully",
      match
    });
  } catch (error) {
    const status = error.name === "ValidationError" ? 400 : 500;
    res.status(status).json({ message: error.message });
  }
};

// GET MATCHES BY TOURNAMENT
exports.getMatchesByTournament = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.tournamentId)) {
      return res.status(400).json({ message: "Invalid tournament ID" });
    }
    const matches = await Match.find({
      tournament: req.params.tournamentId
    })
      .populate("teamA", "name")
      .populate("teamB", "name")
      .populate("winner", "name")
      .sort({ matchDate: 1 });

    res.json(matches);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE MATCH RESULT / STATUS (ADMIN)
exports.updateMatch = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid match ID" });
    }
    const { status, scoreA, scoreB, winner } = req.body;
    const match = await Match.findById(req.params.id);
    if (!match) {
      return res.status(404).json({ message: "Match not found" });
    }

    if (status !== undefined) match.status = status;
    if (scoreA !== undefined) match.scoreA = scoreA;
    if (scoreB !== undefined) match.scoreB = scoreB;
    if (winner !== undefined) {
      if (
        winner &&
        winner !== match.teamA.toString() &&
        winner !== match.teamB.toString()
      ) {
        return res.status(400).json({ message: "Winner must be one of the competing teams" });
      }
      match.winner = winner || null;
    }

    await match.save();
    const populated = await Match.findById(match._id)
      .populate("teamA", "name")
      .populate("teamB", "name")
      .populate("winner", "name");

    res.json({ message: "Match updated successfully", match: populated });
  } catch (error) {
    const status = error.name === "ValidationError" ? 400 : 500;
    res.status(status).json({ message: error.message });
  }
};

// DELETE MATCH (ADMIN)
exports.deleteMatch = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid match ID" });
    }
    const match = await Match.findByIdAndDelete(req.params.id);
    if (!match) {
      return res.status(404).json({ message: "Match not found" });
    }
    res.json({ message: "Match deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
