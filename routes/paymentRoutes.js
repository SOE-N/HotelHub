
const express = require("express");
const router = express.Router();

// Import Mongoose models
const Payment = require("../models/Payment");
const Reservation = require("../models/Reservation");

// Generate the next Payment ID
async function generatePaymentId() {
    const payments = await Payment.find({}, { paymentId: 1 });

    if (payments.length === 0) {
        return "P001";
    }

    const highestNumber = payments.reduce((max, payment) => {
        const number = parseInt(payment.paymentId.substring(1));

        return Math.max(max, number);
    }, 0);

    const nextNumber = highestNumber + 1;

    return "P" + String(nextNumber).padStart(3, "0");
}

// GET: Retrieve all payments
router.get("/", async (req, res) => {
    try {
        const payments = await Payment.find().populate({
            path: "reservation",
            populate: [
                { path: "guest" },
                { path: "room" }
            ]
        });

        res.status(200).json(payments);

    } catch (error) {
        res.status(500).json({
            message: "Error retrieving payments",
            error: error.message
        });
    }
});

// GET: Retrieve one payment by MongoDB ID
router.get("/:id", async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.id).populate({
            path: "reservation",
            populate: [
                { path: "guest" },
                { path: "room" }
            ]
        });

        if (!payment) {
            return res.status(404).json({
                message: "Payment not found"
            });
        }

        res.status(200).json(payment);

    } catch (error) {
        res.status(400).json({
            message: "Invalid payment ID",
            error: error.message
        });
    }
});

// POST: Add a new payment
router.post("/", async (req, res) => {
    try {
        const reservation = await Reservation.findById(
            req.body.reservation
        );

        if (!reservation) {
            return res.status(404).json({
                message: "Reservation not found"
            });
        }

        const paymentId = await generatePaymentId();

        const newPayment = new Payment({
            paymentId: paymentId,
            reservation: reservation._id,
            amount: req.body.amount,
            paymentMethod: req.body.paymentMethod,
            paymentDate: req.body.paymentDate,
            status: req.body.status
        });

        const savedPayment = await newPayment.save();

        res.status(201).json({
            message: "Payment added successfully",
            payment: savedPayment
        });

    } catch (error) {
        res.status(400).json({
            message: "Error adding payment",
            error: error.message
        });
    }
});

// PUT: Update an existing payment
router.put("/:id", async (req, res) => {
    try {
        const reservation = await Reservation.findById(
            req.body.reservation
        );

        if (!reservation) {
            return res.status(404).json({
                message: "Reservation not found"
            });
        }

        const updatedPayment = await Payment.findByIdAndUpdate(
            req.params.id,
            {
                reservation: reservation._id,
                amount: req.body.amount,
                paymentMethod: req.body.paymentMethod,
                paymentDate: req.body.paymentDate,
                status: req.body.status
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!updatedPayment) {
            return res.status(404).json({
                message: "Payment not found"
            });
        }

        res.status(200).json({
            message: "Payment updated successfully",
            payment: updatedPayment
        });

    } catch (error) {
        res.status(400).json({
            message: "Error updating payment",
            error: error.message
        });
    }
});

// DELETE: Delete a payment
router.delete("/:id", async (req, res) => {
    try {
        const deletedPayment = await Payment.findByIdAndDelete(
            req.params.id
        );

        if (!deletedPayment) {
            return res.status(404).json({
                message: "Payment not found"
            });
        }

        res.status(200).json({
            message: "Payment deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            message: "Error deleting payment",
            error: error.message
        });
    }
});

// Export the router
module.exports = router;
