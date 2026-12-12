const mongoose = require("mongoose");

const playerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    },
    age: {
      type: Number,
      required: true
    },
    role: {
      type: String, // batsman, bowler, striker, defender, etc.
      required: true
    },
    sport: {
      type: String,
      enum: ["cricket", "football", "badminton", "tennis", "basketball", "volleyball"],
      lowercase: true,
      trim: true,
      required: true
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Player", playerSchema);
