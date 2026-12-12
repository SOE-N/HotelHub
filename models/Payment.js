
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const paymentSchema = new Schema({

    paymentId: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    reservation: {
        type: Schema.Types.ObjectId,
        ref: "reservation",
        required: true
    },

    amount: {
        type: Number,
        required: true,
        min: 0.01
    },

    paymentMethod: {
        type: String,
        required: true,
        enum: ["Cash", "Credit Card", "Debit Card", "Bank Transfer"]
    },

    paymentDate: {
        type: Date,
        required: true,
        default: Date.now
    },

    status: {
        type: String,
        required: true,
        enum: ["Paid", "Pending", "Partially Paid", "Refunded"],
        default: "Pending"
    }

}, { timestamps: true });

const Payment = mongoose.model("payment", paymentSchema);

module.exports = Payment;
