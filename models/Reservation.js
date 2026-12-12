
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const reservationSchema = new Schema({

    bookingId: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    guest: {
        type: Schema.Types.ObjectId,
        ref: "guest",
        required: true
    },

    room: {
        type: Schema.Types.ObjectId,
        ref: "room",
        required: true
    },

    checkIn: {
        type: Date,
        required: true
    },

    checkOut: {
        type: Date,
        required: true,
        validate: {
            validator: function(value) {
                return !this.checkIn || value > this.checkIn;
            },
            message: "Check-out date must be after check-in date."
        }
    },

    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },

    status: {
        type: String,
        required: true,
        enum: ["Confirmed", "Pending", "Cancelled"],
        default: "Pending"
    }

}, { timestamps: true });

const Reservation = mongoose.model("reservation", reservationSchema);

module.exports = Reservation;
