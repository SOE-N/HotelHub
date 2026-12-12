
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const guestSchema = new Schema({
    guestId: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    firstName: {
        type: String,
        required: true,
        trim: true,
        maxlength: 50
    },

    lastName: {
        type: String,
        required: true,
        trim: true,
        maxlength: 50
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },

    phone: {
        type: String,
        required: true,
        trim: true
    },

    address: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200
    }

}, { timestamps: true });

const Guest = mongoose.model("guest", guestSchema);

module.exports = Guest;
