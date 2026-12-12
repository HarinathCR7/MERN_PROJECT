const mongoose = require("mongoose");
const Tournament = require("../models/Tournament");

// CREATE TOURNAMENT (ADMIN)
exports.createTournament = async (req, res) => {
  const { name, sport, location } = req.body;
  if (!name || !sport || !location) {
    return res.status(400).json({ message: "Tournament name, sport, and location are required" });
  }

  try {
    const tournament = await Tournament.create({
      ...req.body,
      sport: sport.toLowerCase().trim(),
      createdBy: req.user.id
    });

    res.status(201).json({
      message: "Tournament created successfully",
      tournament
    });
  } catch (error) {
    const status = error.name === "ValidationError" ? 400 : 500;
    res.status(status).json({ message: error.message });
  }
};

// GET ALL TOURNAMENTS
exports.getTournaments = async (req, res) => {
  try {
    const tournaments = await Tournament.find().sort({ createdAt: -1 });
    res.json(tournaments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET TOURNAMENT BY SPORT
exports.getBySport = async (req, res) => {
  try {
    const tournaments = await Tournament.find({
      sport: req.params.sport.toLowerCase().trim()
    }).sort({ createdAt: -1 });
    res.json(tournaments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET SINGLE TOURNAMENT
exports.getTournamentById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid tournament ID" });
    }
    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) {
      return res.status(404).json({ message: "Tournament not found" });
    }
    res.json(tournament);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE TOURNAMENT (ADMIN)
exports.updateTournament = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid tournament ID" });
    }
    const updates = { ...req.body };
    if (updates.sport) {
      updates.sport = updates.sport.toLowerCase().trim();
    }
    const tournament = await Tournament.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );
    if (!tournament) {
      return res.status(404).json({ message: "Tournament not found" });
    }
    res.json({ message: "Tournament updated successfully", tournament });
  } catch (error) {
    const status = error.name === "ValidationError" ? 400 : 500;
    res.status(status).json({ message: error.message });
  }
};

// DELETE TOURNAMENT (ADMIN)
exports.deleteTournament = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid tournament ID" });
    }
    const tournament = await Tournament.findByIdAndDelete(req.params.id);
    if (!tournament) {
      return res.status(404).json({ message: "Tournament not found" });
    }
    res.json({ message: "Tournament deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
