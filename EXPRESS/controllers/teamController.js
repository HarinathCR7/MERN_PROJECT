const mongoose = require("mongoose");
const Team = require("../models/Team");
const Tournament = require("../models/Tournament");

// CREATE TEAM (Authenticated User)
exports.createTeam = async (req, res) => {
  try {
    const { name, sport, tournament } = req.body;

    if (!name || !sport || !tournament) {
      return res.status(400).json({
        message: "Team name, sport, and tournament are required"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(tournament)) {
      return res.status(400).json({ message: "Invalid tournament ID" });
    }

    const existingTournament = await Tournament.findById(tournament);
    if (!existingTournament) {
      return res.status(404).json({ message: "Tournament not found" });
    }

    const normalizedSport = sport.toLowerCase().trim();
    if (existingTournament.sport.toLowerCase() !== normalizedSport) {
      return res.status(400).json({
        message: `Team sport must match tournament sport (${existingTournament.sport})`
      });
    }

    if (existingTournament.maxTeams) {
      const currentCount = await Team.countDocuments({ tournament });
      if (currentCount >= existingTournament.maxTeams) {
        return res.status(400).json({
          message: "Tournament has reached maximum team capacity"
        });
      }
    }

    const team = await Team.create({
      name: name.trim(),
      sport: normalizedSport,
      tournament,
      createdBy: req.user.id
    });

    res.status(201).json({
      message: "Team registered successfully",
      team
    });
  } catch (error) {
    const status = error.name === "ValidationError" ? 400 : 500;
    res.status(status).json({ message: error.message });
  }
};

// GET TEAMS BY TOURNAMENT
exports.getTeamsByTournament = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.tournamentId)) {
      return res.status(400).json({ message: "Invalid tournament ID" });
    }
    const teams = await Team.find({
      tournament: req.params.tournamentId
    }).populate("createdBy", "name email");

    res.json(teams);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET SINGLE TEAM
exports.getTeamById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid team ID" });
    }
    const team = await Team.findById(req.params.id)
      .populate("tournament", "name sport")
      .populate("createdBy", "name email");
    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }
    res.json(team);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE TEAM (Owner or Admin)
exports.deleteTeam = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid team ID" });
    }
    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    const isOwner = team.createdBy?.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Access denied" });
    }

    await team.deleteOne();
    res.json({ message: "Team deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
