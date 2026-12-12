const mongoose = require("mongoose");
const Player = require("../models/Player");
const Team = require("../models/Team");

// ADD PLAYER
exports.addPlayer = async (req, res) => {
  try {
    const { name, age, role, sport, team } = req.body;

    if (!name || !age || !role || !sport || !team) {
      return res.status(400).json({
        message: "All player fields are required"
      });
    }

    const numericAge = Number(age);
    if (!Number.isFinite(numericAge) || numericAge <= 0) {
      return res.status(400).json({
        message: "Player age must be valid"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(team)) {
      return res.status(400).json({ message: "Invalid team ID" });
    }

    const existingTeam = await Team.findById(team);
    if (!existingTeam) {
      return res.status(404).json({ message: "Team not found" });
    }

    const normalizedSport = sport.toLowerCase().trim();
    if (existingTeam.sport.toLowerCase() !== normalizedSport) {
      return res.status(400).json({
        message: `Player sport must match team sport (${existingTeam.sport})`
      });
    }

    const player = await Player.create({
      name: name.trim(),
      age: numericAge,
      role: role.trim(),
      sport: normalizedSport,
      team
    });

    res.status(201).json({
      message: "Player added successfully",
      player
    });
  } catch (error) {
    const status = error.name === "ValidationError" ? 400 : 500;
    res.status(status).json({ message: error.message });
  }
};

// GET PLAYERS BY TEAM
exports.getPlayersByTeam = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.teamId)) {
      return res.status(400).json({ message: "Invalid team ID" });
    }
    const players = await Player.find({
      team: req.params.teamId
    });
    res.json(players);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE PLAYER (Team Owner or Admin)
exports.deletePlayer = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid player ID" });
    }
    const player = await Player.findById(req.params.id).populate("team");
    if (!player) {
      return res.status(404).json({ message: "Player not found" });
    }

    const isOwner = player.team?.createdBy?.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Access denied" });
    }

    await player.deleteOne();
    res.json({ message: "Player removed successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
