
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

// Import routes
const guestRoutes = require("./routes/guestRoutes");
const roomRoutes = require("./routes/roomRoutes");
const reservationRoutes = require("./routes/reservationRoutes");
const paymentRoutes = require("./routes/paymentRoutes");

// Create Express application
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/guests", guestRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/payments", paymentRoutes);

// Serve frontend files from public folder
app.use(express.static(path.join(__dirname, "public")));

// Test room route
app.get("/test-room", (req, res) => {
    res.send("Room route is working!");
});

// Server configuration
const PORT = process.env.PORT || 3000;

// Select database
const dbType = process.env.DB_MODE || "local";

console.log("Selected database:", dbType);
console.log("Atlas URI loaded:", !!process.env.ATLAS_MONGODB_URI);

// Select MongoDB connection string
const mongoURI =
    dbType === "atlas"
        ? process.env.ATLAS_MONGODB_URI
        : process.env.LOCAL_MONGODB_URI;

console.log("MongoDB URI selected:", !!mongoURI);

// Check connection string
if (!mongoURI) {
    console.error("MongoDB connection string is missing. Check your .env file.");
    process.exit(1);
}

// Connect to MongoDB
mongoose.connect(mongoURI, {
    serverSelectionTimeoutMS: 10000
})
    .then(() => {
        console.log(`MongoDB (${dbType}) connected successfully!`);

        // Start Express server only after successful database connection
        app.listen(PORT, () => {
            console.log(`HotelHub server running on http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB connection error:", error.message);
        process.exit(1);
    });
