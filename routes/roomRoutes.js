
const express = require("express");
const router = express.Router();

// Import Mongoose models
const Room = require("../models/Room");
const Reservation = require("../models/Reservation");

// GET: Retrieve all rooms
router.get("/", async (req, res) => {
    try {
        const rooms = await Room.find();

        res.status(200).json(rooms);

    } catch (error) {
        res.status(500).json({
            message: "Error retrieving rooms",
            error: error.message
        });
    }
});


// GET: Retrieve one room by MongoDB ID
router.get("/:id", async (req, res) => {
    try {
        const room = await Room.findById(req.params.id);

        if (!room) {
            return res.status(404).json({
                message: "Room not found"
            });
        }

        res.status(200).json(room);

    } catch (error) {
        res.status(400).json({
            message: "Invalid room ID",
            error: error.message
        });
    }
});

// POST: Add a new room
router.post("/", async (req, res) => {
    try {
        const newRoom = new Room({
            roomNumber: req.body.roomNumber,
            roomType: req.body.roomType,
            pricePerNight: req.body.pricePerNight,
            capacity: req.body.capacity,
            status: req.body.status
        });

        const savedRoom = await newRoom.save();

        res.status(201).json({
            message: "Room added successfully",
            room: savedRoom
        });

    } catch (error) {
        res.status(400).json({
            message: "Error adding room",
            error: error.message
        });
    }
});

// PUT: Update an existing room
router.put("/:id", async (req, res) => {
    try {
        const updatedRoom = await Room.findByIdAndUpdate(
            req.params.id,
            {
                roomNumber: req.body.roomNumber,
                roomType: req.body.roomType,
                pricePerNight: req.body.pricePerNight,
                capacity: req.body.capacity,
                status: req.body.status
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!updatedRoom) {
            return res.status(404).json({
                message: "Room not found"
            });
        }

        res.status(200).json({
            message: "Room updated successfully",
            room: updatedRoom
        });

    } catch (error) {
        res.status(400).json({
            message: "Error updating room",
            error: error.message
        });
    }
});

// DELETE: Delete a room
router.delete("/:id", async (req, res) => {
    try {
        const room = await Room.findById(req.params.id);

        if (!room) {
            return res.status(404).json({
                message: "Room not found"
            });
        }

        // Check whether the room has reservations
        const existingReservation = await Reservation.findOne({
            room: room._id
        });

        if (existingReservation) {
            return res.status(409).json({
                message: "Cannot delete room because reservations are linked to it"
            });
        }

        await Room.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Room deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            message: "Error deleting room",
            error: error.message
        });
    }
});

// Export the router
module.exports = router;
