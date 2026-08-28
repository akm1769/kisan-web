const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  farmerId: { type: String, required: true },
  farmerName: { type: String, required: true },
  phone: { type: String, required: true },
  centreId: { type: String, required: true },
  centreName: { type: String, required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  queueNumber: { type: Number, required: true },
  status: { type: String, default: "Booked" }, // Booked | Serving | Completed
  procurementStatus: { type: String, default: "Pending" },
  paymentStatus: { type: String, default: "Pending" },
  paymentAmount: { type: Number, default: null },
  paymentCompletedAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Booking", bookingSchema);
