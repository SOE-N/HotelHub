
// Import required modules
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
require("dotenv").config({
    path: path.join(__dirname, "../.env")
});

// Import Mongoose models
const Guest = require("../models/Guest");
const Room = require("../models/Room");
const Reservation = require("../models/Reservation");
const Payment = require("../models/Payment");

// Read JSON files
function loadJSON(fileName) {
    const filePath = path.join(__dirname, "../data", fileName);

    return JSON.parse(
        fs.readFileSync(filePath, "utf8")
    );
}

// Import data into MongoDB
async function importData() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB connected successfully!");

        // Load JSON datasets
        const guestsData = loadJSON("guests.json");
        const roomsData = loadJSON("rooms.json");
        const reservationsData = loadJSON("reservations.json");
        const paymentsData = loadJSON("payments.json");

        // 1. Import Guests
        for (const guest of guestsData) {
            await Guest.findOneAndUpdate(
                { guestId: guest.guestId },
                guest,
                {
                    upsert: true,
                    returnDocument: "after",
                    runValidators: true
                }
            );
        }

        console.log("Guests imported successfully!");

        // 2. Import Rooms
        for (const room of roomsData) {
            await Room.findOneAndUpdate(
                { roomNumber: Number(room.roomNumber) },
                {
                    ...room,
                    roomNumber: Number(room.roomNumber)
                },
                {
                    upsert: true,
                    returnDocument: "after",
                    runValidators: true
                }
            );
        }

        console.log("Rooms imported successfully!");

        // 3. Import Reservations
        for (const reservation of reservationsData) {

            // Find the related guest
            const guest = await Guest.findOne({
                guestId: reservation.guestId
            });

            // Find the related room
            const room = await Room.findOne({
                roomNumber: Number(reservation.roomNumber)
            });

            if (!guest || !room) {
                throw new Error(
                    `Guest or room not found for booking ${reservation.bookingId}`
                );
            }

            await Reservation.findOneAndUpdate(
                { bookingId: reservation.bookingId },
                {
                    bookingId: reservation.bookingId,
                    guest: guest._id,
                    room: room._id,
                    checkIn: reservation.checkIn,
                    checkOut: reservation.checkOut,
                    totalAmount: reservation.totalAmount,
                    status: reservation.status
                },
                {
                    upsert: true,
                    returnDocument: "after",
                    runValidators: true
                }
            );
        }

        console.log("Reservations imported successfully!");

        // 4. Import Payments
        for (const payment of paymentsData) {

            // Find the related reservation
            const reservation = await Reservation.findOne({
                bookingId: payment.bookingId
            });

            if (!reservation) {
                throw new Error(
                    `Reservation not found for payment ${payment.paymentId}`
                );
            }

            await Payment.findOneAndUpdate(
                { paymentId: payment.paymentId },
                {
                    paymentId: payment.paymentId,
                    reservation: reservation._id,
                    amount: payment.amount,
                    paymentMethod: payment.paymentMethod,
                    paymentDate: payment.paymentDate,
                    status: payment.status
                },
                {
                    upsert: true,
                    returnDocument: "after",
                    runValidators: true
                }
            );
        }

        console.log("Payments imported successfully!");

        console.log("--------------------------------");
        console.log("All data imported successfully!");
        console.log("--------------------------------");

    } catch (error) {
        console.error("Error importing data:", error);

    } finally {
        await mongoose.disconnect();
        console.log("MongoDB connection closed.");
    }
}

// Run the import function
importData();
