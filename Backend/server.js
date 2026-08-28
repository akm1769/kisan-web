require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const Farmer = require("./models/Farmer");
const Centre = require("./models/Centre");
const Booking = require("./models/Booking");
const Otp = require("./models/Otp");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());


// =====================================================
// DATABASE CONNECTION
// =====================================================

const MONGODB_URI =
    process.env.MONGODB_URI ||
    "mongodb+srv://amoghakrishnam99:0bJFh0kYW2PMV7Rd@cluster0.rwttrl2.mongodb.net/kisan_queue?appName=Cluster0";

mongoose
    .connect(MONGODB_URI)
    .then(() => console.log("Connected to MongoDB"))
    .catch((err) => {
        console.error("MongoDB connection error:", err.message);
        process.exit(1);
    });


// =====================================================
// TEST
// =====================================================

app.get("/", (req, res) => {
    res.json({
        message: "Smart Procurement Backend is running"
    });
});


// =====================================================
// SEND OTP  (simulated — logs to console instead of real SMS)
// =====================================================

app.post("/api/otp/send", async (req, res) => {

    const { phone } = req.body;

    if (!phone || phone.trim().length < 10) {
        return res.status(400).json({
            message: "Valid mobile number is required"
        });
    }

    // remove any previous unverified OTPs for this number
    await Otp.deleteMany({ phone });

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    await Otp.create({ phone, code, expiresAt });

    // ---------------------------------------------------
    // TODO (production): replace this console.log with a
    // real SMS gateway call (e.g. Twilio, MSG91) to actually
    // send `code` to the farmer's phone.
    // ---------------------------------------------------
    console.log(`[OTP] ${phone} -> ${code} (expires in 5 min)`);

    res.json({
        message: "OTP sent successfully",
        // devOtp is included ONLY for local demo/testing convenience.
        // Remove this field once a real SMS gateway is wired in.
        devOtp: code
    });
});


// =====================================================
// VERIFY OTP
// =====================================================

app.post("/api/otp/verify", async (req, res) => {

    const { phone, code } = req.body;

    if (!phone || !code) {
        return res.status(400).json({
            message: "Phone and OTP code are required"
        });
    }

    const otpRecord = await Otp.findOne({ phone, code });

    if (!otpRecord) {
        return res.status(400).json({
            message: "Invalid OTP"
        });
    }

    if (otpRecord.expiresAt < new Date()) {
        await Otp.deleteOne({ _id: otpRecord._id });
        return res.status(400).json({
            message: "OTP has expired. Please request a new one."
        });
    }

    otpRecord.verified = true;
    await otpRecord.save();

    res.json({
        message: "OTP verified successfully",
        verified: true
    });
});


// =====================================================
// CHECK FARMER
// =====================================================

app.post("/api/farmer/check", async (req, res) => {

    const { phone } = req.body;

    if (!phone) {
        return res.status(400).json({
            message: "Mobile number is required"
        });
    }

    const farmer = await Farmer.findOne({ phone });

    if (!farmer) {
        return res.json({ registered: false });
    }

    res.json({
        registered: true,
        farmer
    });
});


// =====================================================
// FARMER REGISTRATION
// =====================================================

app.post("/api/register", async (req, res) => {

    const { name, phone, village } = req.body;

    if (!name || !phone || !village) {
        return res.status(400).json({
            message: "Please fill all fields"
        });
    }

    const existingFarmer = await Farmer.findOne({ phone });

    if (existingFarmer) {
        return res.status(409).json({
            message: "This mobile number is already registered"
        });
    }

    const newFarmer = await Farmer.create({ name, phone, village });

    res.status(201).json({
        message: "Registration successful",
        farmer: newFarmer
    });
});


// =====================================================
// GET CENTRES
// =====================================================

app.get("/api/centres", async (req, res) => {
    const centres = await Centre.find();
    res.json(centres);
});


// =====================================================
// GET ALL BOOKINGS
// =====================================================

app.get("/api/bookings", async (req, res) => {
    const bookings = await Booking.find();
    res.json(bookings);
});


// =====================================================
// BOOK SLOT
// =====================================================

app.post("/api/bookings", async (req, res) => {

    const { farmerId, centreId, date, time } = req.body;

    if (!farmerId || !centreId || !date || !time) {
        return res.status(400).json({
            message: "Please select centre, date and time"
        });
    }

    const today = new Date().toISOString().split("T")[0];

    if (date < today) {
        return res.status(400).json({
            message: "You cannot book a past date"
        });
    }

    const farmer = await Farmer.findById(farmerId).catch(() => null);

    if (!farmer) {
        return res.status(404).json({
            message: "Farmer not found"
        });
    }

    const centre = await Centre.findById(centreId).catch(() => null);

    if (!centre) {
        return res.status(404).json({
            message: "Procurement centre not found"
        });
    }

    if (!centre.slots.includes(time)) {
        return res.status(400).json({
            message: "Invalid time slot for this centre"
        });
    }

    const existingBooking = await Booking.findOne({ farmerId, date });

    if (existingBooking) {
        return res.status(409).json({
            message: "You already have a booking for this date"
        });
    }

    const slotBookings = await Booking.find({ centreId, date, time });

    const highestQueueNumber = slotBookings.reduce(
        (highest, booking) => Math.max(highest, Number(booking.queueNumber) || 0),
        0
    );

    const queueNumber = highestQueueNumber + 1;

    const newBooking = await Booking.create({
        farmerId,
        farmerName: farmer.name,
        phone: farmer.phone,
        centreId,
        centreName: centre.name,
        date,
        time,
        queueNumber,
        status: "Booked",
        procurementStatus: "Pending",
        paymentStatus: "Pending",
        paymentAmount: null
    });

    res.status(201).json({
        message: "Slot booked successfully",
        booking: newBooking
    });
});


// =====================================================
// FARMER QUEUE
// =====================================================

app.get("/api/queue/:farmerId", async (req, res) => {

    const { farmerId } = req.params;

    const farmerBookings = await Booking.find({ farmerId }).sort({ createdAt: -1 });

    if (farmerBookings.length === 0) {
        return res.status(404).json({
            message: "No booking found"
        });
    }

    const booking = farmerBookings[0];

    const sameSlot = await Booking.find({
        centreId: booking.centreId,
        date: booking.date,
        time: booking.time
    });

    const serving = sameSlot.find((item) => item.status === "Serving");

    const waiting = sameSlot
        .filter((item) => item.status === "Booked")
        .sort((a, b) => Number(a.queueNumber) - Number(b.queueNumber));

    let nowServing = 0;
    if (serving) {
        nowServing = Number(serving.queueNumber);
    }

    let peopleAhead = 0;

    if (booking.status === "Booked") {
        peopleAhead = sameSlot.filter(
            (item) =>
                item.status === "Booked" &&
                Number(item.queueNumber) < Number(booking.queueNumber)
        ).length;
    }

    if (booking.status === "Serving" || booking.status === "Completed") {
        peopleAhead = 0;
    }

    res.json({
        booking,
        nowServing,
        peopleAhead,
        waitingCount: waiting.length
    });
});


// =====================================================
// NEXT FARMER
// =====================================================

app.put("/api/queue/next", async (req, res) => {

    const { centreId, date, time } = req.body;

    if (!centreId || !date || !time) {
        return res.status(400).json({
            message: "Centre, date and time are required"
        });
    }

    const currentServing = await Booking.findOne({
        centreId, date, time, status: "Serving"
    });

    if (currentServing) {
        return res.status(409).json({
            message: `Farmer #${currentServing.queueNumber} is currently being served`
        });
    }

    const nextBooking = await Booking.findOne({
        centreId, date, time, status: "Booked"
    }).sort({ queueNumber: 1 });

    if (!nextBooking) {
        return res.status(404).json({
            message: "No farmers are waiting"
        });
    }

    nextBooking.status = "Serving";
    await nextBooking.save();

    res.json({
        message: `Now serving queue #${nextBooking.queueNumber}`,
        booking: nextBooking
    });
});


// =====================================================
// CENTRE QUEUE
// =====================================================

app.get("/api/centre/queue", async (req, res) => {

    const { centreId, date, time } = req.query;

    if (!centreId || !date || !time) {
        return res.status(400).json({
            message: "Centre, date and time are required"
        });
    }

    const queue = await Booking.find({ centreId, date, time }).sort({ queueNumber: 1 });

    res.json(queue);
});


// =====================================================
// COMPLETE PROCUREMENT
// =====================================================

app.put("/api/queue/complete/:id", async (req, res) => {

    const { id } = req.params;

    const booking = await Booking.findById(id).catch(() => null);

    if (!booking) {
        return res.status(404).json({
            message: "Booking not found"
        });
    }

    if (booking.status !== "Serving") {
        return res.status(400).json({
            message: "Only the currently serving farmer can be completed"
        });
    }

    booking.status = "Completed";
    booking.procurementStatus = "Completed";
    await booking.save();

    res.json({
        message: "Procurement completed",
        booking
    });
});


// =====================================================
// MARK PAYMENT AS COMPLETED
// =====================================================

app.put("/api/payment/complete/:id", async (req, res) => {

    const { id } = req.params;
    const { amount } = req.body;

    const booking = await Booking.findById(id).catch(() => null);

    if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.procurementStatus !== "Completed") {
        return res.status(400).json({
            message: "Procurement must be completed first"
        });
    }

    if (booking.paymentStatus === "Paid") {
        return res.status(400).json({
            message: "Payment is already completed"
        });
    }

    if (amount === undefined || amount === null || Number(amount) <= 0) {
        return res.status(400).json({
            message: "Valid payment amount is required"
        });
    }

    booking.paymentStatus = "Paid";
    booking.paymentAmount = Number(amount);
    booking.paymentCompletedAt = new Date();
    await booking.save();

    res.json({
        message: "Payment marked as completed",
        booking
    });
});


// =====================================================
// FARMER STATUS
// =====================================================

app.get("/api/status/:farmerId", async (req, res) => {

    const { farmerId } = req.params;

    const latestBooking = await Booking.findOne({ farmerId }).sort({ createdAt: -1 });

    if (!latestBooking) {
        return res.status(404).json({
            message: "No booking found"
        });
    }

    res.json({
        booking: latestBooking,
        procurementStatus: latestBooking.procurementStatus,
        paymentStatus: latestBooking.paymentStatus
    });
});


// =====================================================
// SEED CENTRES (run once to populate sample data)
// =====================================================

app.post("/api/seed/centres", async (req, res) => {

    const count = await Centre.countDocuments();

    if (count > 0) {
        return res.json({ message: "Centres already exist, skipping seed" });
    }

    const centres = await Centre.insertMany([
        {
            name: "Belthangady APMC",
            location: "Belthangady",
            slots: ["08:00-09:00", "09:00-10:00", "10:00-11:00", "11:00-12:00"]
        },
        {
            name: "Puttur Procurement Centre",
            location: "Puttur",
            slots: ["08:00-09:00", "09:00-10:00", "10:00-11:00", "11:00-12:00"]
        }
    ]);

    res.json({ message: "Sample centres created", centres });
});


// =====================================================
// START SERVER
// =====================================================

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
