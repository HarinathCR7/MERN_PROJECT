const mongoose = require("mongoose");

const tournamentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    },
    sport: {
      type: String,
      enum: ["cricket", "football", "badminton", "tennis", "basketball", "volleyball"],
      lowercase: true,
      trim: true,
      required: true
    },
    location: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: "",
      trim: true
    },
    startDate: Date,
    endDate: Date,
    maxTeams: Number,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },
    status: {
      type: String,
      enum: ["upcoming", "ongoing", "completed"],
      default: "upcoming"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Tournament", tournamentSchema);
