
const express = require("express");
const router = express.Router();

// Import Mongoose models
const Reservation = require("../models/Reservation");
const Guest = require("../models/Guest");
const Room = require("../models/Room");
const Payment = require("../models/Payment");


// Generate a new booking ID
async function generateBookingId() {

    const reservations = await Reservation.find({}, {
        bookingId: 1
    });

    if (reservations.length === 0) {
        return "B001";
    }

    const highestNumber = reservations.reduce((max, reservation) => {

        const number = parseInt(reservation.bookingId.substring(1));

        return Math.max(max, number);

    }, 0);

    const nextNumber = highestNumber + 1;

    return "B" + String(nextNumber).padStart(3, "0");
}


// CHECK ROOM AVAILABILITY FOR SELECTED DATES

async function checkRoomAvailability(
    roomId,
    checkIn,
    checkOut,
    excludeReservationId = null
) {

    const startDate = new Date(checkIn);
    const endDate = new Date(checkOut);

    // Validate dates
    if (
        !checkIn ||
        !checkOut ||
        Number.isNaN(startDate.getTime()) ||
        Number.isNaN(endDate.getTime()) ||
        endDate <= startDate
    ) {

        throw new Error(
            "Please provide valid check-in and check-out dates."
        );

    }

    // Find overlapping Pending or Confirmed reservations
    const query = {

        room: roomId,

        status: {
            $in: ["Pending", "Confirmed"]
        },

        checkIn: {
            $lt: endDate
        },

        checkOut: {
            $gt: startDate
        }

    };

    // Exclude the current reservation when editing
    if (excludeReservationId) {

        query._id = {
            $ne: excludeReservationId
        };

    }

    return await Reservation.findOne(query);

}


// GET: Retrieve all reservations
router.get("/", async (req, res) => {

    try {

        const reservations = await Reservation.find()
            .populate("guest")
            .populate("room");

        res.status(200).json(reservations);

    } catch (error) {

        res.status(500).json({
            message: "Error retrieving reservations",
            error: error.message
        });

    }

});


// GET: Retrieve one reservation by MongoDB ID
router.get("/:id", async (req, res) => {

    try {

        const reservation = await Reservation.findById(req.params.id)
            .populate("guest")
            .populate("room");

        if (!reservation) {

            return res.status(404).json({
                message: "Reservation not found"
            });

        }

        res.status(200).json(reservation);

    } catch (error) {

        res.status(400).json({
            message: "Invalid reservation ID",
            error: error.message
        });

    }

});


// POST: Create a new reservation
router.post("/", async (req, res) => {

    try {

        // Check whether the guest exists
        const guest = await Guest.findById(req.body.guest);

        if (!guest) {

            return res.status(404).json({
                message: "Guest not found"
            });

        }

        // Check whether the room exists
        const room = await Room.findById(req.body.room);

        if (!room) {

            return res.status(404).json({
                message: "Room not found"
            });

        }

        // Check whether the room is generally available
        if (room.status !== "Available") {

            return res.status(400).json({
                message: "This room is not available"
            });

        }

        // Check for overlapping reservations
        if (
            req.body.status === "Pending" ||
            req.body.status === "Confirmed"
        ) {

            const conflictingReservation = await checkRoomAvailability(
                req.body.room,
                req.body.checkIn,
                req.body.checkOut
            );

            if (conflictingReservation) {

                return res.status(409).json({

                    message: `Room is already reserved during these dates. Existing booking: ${conflictingReservation.bookingId}`

                });

            }

        }

        // Generate a booking ID automatically
        const bookingId = await generateBookingId();

        // Create a new reservation
        const newReservation = new Reservation({

            bookingId: bookingId,
            guest: req.body.guest,
            room: req.body.room,
            checkIn: req.body.checkIn,
            checkOut: req.body.checkOut,
            totalAmount: req.body.totalAmount,
            status: req.body.status

        });

        const savedReservation = await newReservation.save();

        // Retrieve reservation with guest and room information
        const reservation = await Reservation.findById(savedReservation._id)
            .populate("guest")
            .populate("room");

        res.status(201).json({

            message: "Reservation created successfully",
            reservation: reservation

        });

    } catch (error) {

        res.status(400).json({

            message: "Error creating reservation",
            error: error.message

        });

    }

});


// PUT: Update an existing reservation
router.put("/:id", async (req, res) => {

    try {

        // Find the existing reservation
        const existingReservation = await Reservation.findById(
            req.params.id
        );

        if (!existingReservation) {

            return res.status(404).json({
                message: "Reservation not found"
            });

        }

        // Check whether the guest exists
        const guest = await Guest.findById(req.body.guest);

        if (!guest) {

            return res.status(404).json({
                message: "Guest not found"
            });

        }

        // Check whether the room exists
        const room = await Room.findById(req.body.room);

        if (!room) {

            return res.status(404).json({
                message: "Room not found"
            });

        }

        // Check for overlapping reservations
        if (
            req.body.status === "Pending" ||
            req.body.status === "Confirmed"
        ) {

            const conflictingReservation = await checkRoomAvailability(
                req.body.room,
                req.body.checkIn,
                req.body.checkOut,
                req.params.id
            );

            if (conflictingReservation) {

                return res.status(409).json({

                    message: `Room is already reserved during these dates. Existing booking: ${conflictingReservation.bookingId}`

                });

            }

        }

        // Update the reservation
        const updatedReservation = await Reservation.findByIdAndUpdate(

            req.params.id,

            {
                guest: req.body.guest,
                room: req.body.room,
                checkIn: req.body.checkIn,
                checkOut: req.body.checkOut,
                totalAmount: req.body.totalAmount,
                status: req.body.status
            },

            {
                returnDocument: "after",
                runValidators: true
            }

        );

        // Retrieve updated reservation with guest and room information
        const reservation = await Reservation.findById(updatedReservation._id)
            .populate("guest")
            .populate("room");

        res.status(200).json({

            message: "Reservation updated successfully",
            reservation: reservation

        });

    } catch (error) {

        res.status(400).json({

            message: "Error updating reservation",
            error: error.message

        });

    }

});


// DELETE: Delete an existing reservation
router.delete("/:id", async (req, res) => {

    try {

        // Find the reservation
        const reservation = await Reservation.findById(req.params.id);

        if (!reservation) {

            return res.status(404).json({
                message: "Reservation not found"
            });

        }

        // Check whether the reservation has payments
        const existingPayment = await Payment.findOne({
            reservation: reservation._id
        });

        if (existingPayment) {

            return res.status(409).json({

                message: "Cannot delete reservation because payment records are linked to it"

            });

        }

        // Delete the reservation
        await Reservation.findByIdAndDelete(req.params.id);

        res.status(200).json({

            message: "Reservation deleted successfully"

        });

    } catch (error) {

        res.status(400).json({

            message: "Error deleting reservation",
            error: error.message

        });

    }

});


module.exports = router;
