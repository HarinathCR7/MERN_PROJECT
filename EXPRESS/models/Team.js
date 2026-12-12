const mongoose = require("mongoose");

const teamSchema = new mongoose.Schema(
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
    tournament: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tournament",
      required: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Team", teamSchema);
