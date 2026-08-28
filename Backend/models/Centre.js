const mongoose = require("mongoose");

const centreSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String },
  slots: { type: [String], required: true }
});

module.exports = mongoose.model("Centre", centreSchema);
