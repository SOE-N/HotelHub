
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const roomSchema = new Schema({

    roomNumber: {
        type: Number,
        required: true,
        unique: true,
        min: 1
    },

    roomType: {
        type: String,
        required: true,
        enum: ["Single", "Double", "Suite", "Deluxe"],
        trim: true
    },

    pricePerNight: {
        type: Number,
        required: true,
        min: 0
    },

    capacity: {
        type: Number,
        required: true,
        min: 1
    },

    status: {
        type: String,
        required: true,
        enum: ["Available", "Occupied", "Maintenance"],
        default: "Available"
    }

}, { timestamps: true });

const Room = mongoose.model("room", roomSchema);

module.exports = Room;
