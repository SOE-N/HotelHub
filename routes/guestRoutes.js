
const express = require("express");
const router = express.Router();

// Import Mongoose models
const Guest = require("../models/Guest");
const Reservation = require("../models/Reservation");

// GET: Retrieve all guests
router.get("/", async (req, res) => {
    try {
        const guests = await Guest.find();

        res.status(200).json(guests);

    } catch (error) {
        res.status(500).json({
            message: "Error retrieving guests",
            error: error.message
        });
    }
});

// GET: Retrieve one guest by MongoDB ID
router.get("/:id", async (req, res) => {
    try {
        const guest = await Guest.findById(req.params.id);

        if (!guest) {
            return res.status(404).json({
                message: "Guest not found"
            });
        }

        res.status(200).json(guest);

    } catch (error) {
        res.status(400).json({
            message: "Invalid guest ID",
            error: error.message
        });
    }
});

// Generate the next guest ID
async function generateGuestId() {

    const guests = await Guest.find({}, { guestId: 1 });

    if (guests.length === 0) {
        return "G001";
    }

    const highestNumber = guests.reduce((max, guest) => {

        const number = parseInt(guest.guestId.substring(1));

        return Math.max(max, number);

    }, 0);

    const nextNumber = highestNumber + 1;

    return "G" + String(nextNumber).padStart(3, "0");

}

// POST: Add a new guest
router.post("/", async (req, res) => {
    try {

        const newGuest = new Guest({
            guestId: await generateGuestId(),
            firstName: req.body.firstName,
            lastName: req.body.lastName,
            email: req.body.email,
            phone: req.body.phone,
            address: req.body.address
        });

        const savedGuest = await newGuest.save();

        res.status(201).json({
            message: "Guest added successfully",
            guest: savedGuest
        });

    } catch (error) {
        res.status(400).json({
            message: "Error adding guest",
            error: error.message
        });
    }
});

// PUT: Update an existing guest
router.put("/:id", async (req, res) => {
    try {
        const updatedGuest = await Guest.findByIdAndUpdate(
            req.params.id,
            {
                firstName: req.body.firstName,
                lastName: req.body.lastName,
                email: req.body.email,
                phone: req.body.phone,
                address: req.body.address
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!updatedGuest) {
            return res.status(404).json({
                message: "Guest not found"
            });
        }

        res.status(200).json({
            message: "Guest updated successfully",
            guest: updatedGuest
        });

    } catch (error) {
        res.status(400).json({
            message: "Error updating guest",
            error: error.message
        });
    }
});

// DELETE: Delete a guest
router.delete("/:id", async (req, res) => {
    try {
        const guest = await Guest.findById(req.params.id);

        if (!guest) {
            return res.status(404).json({
                message: "Guest not found"
            });
        }

        // Check whether the guest has reservations
        const existingReservation = await Reservation.findOne({
            guest: guest._id
        });

        if (existingReservation) {
            return res.status(409).json({
                message: "Cannot delete guest because reservations are linked to this guest"
            });
        }

        await Guest.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Guest deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            message: "Error deleting guest",
            error: error.message
        });
    }
});

// Export the router
module.exports = router;
