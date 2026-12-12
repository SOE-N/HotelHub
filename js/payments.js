// Store the ID of the payment currently being edited
let editingPaymentId = null;

//  LOAD RESERVATIONS FOR THE PAYMENT FORM

async function loadPaymentReservationOptions() {

    try {

        const response = await fetch("http://localhost:3000/api/reservations");

        if (!response.ok) {
            throw new Error("Unable to load reservations");
        }

        const reservations = await response.json();

        const reservationSelect = document.getElementById("paymentReservation");

        reservationSelect.innerHTML =
            '<option value="">Select Reservation</option>';

        reservations.forEach(function (reservation) {

            const option = document.createElement("option");

            const guestName = reservation.guest
                ? reservation.guest.firstName + " " + reservation.guest.lastName
                : "Unknown Guest";

            option.value = reservation._id;
            option.textContent = reservation.bookingId + " - " + guestName;

            reservationSelect.appendChild(option);

        });

    } catch (error) {

        console.error("Payment Reservation Options Error:", error);

        const paymentMessage = document.getElementById("paymentMessage");

        paymentMessage.textContent = error.message;
        paymentMessage.style.color = "red";
    }

}


//  LOAD PAYMENTS FROM MONGODB

async function loadPayments() {

    try {

        const response = await fetch("http://localhost:3000/api/payments");

        if (!response.ok) {
            throw new Error("Unable to retrieve payment information");
        }

        const payments = await response.json();

        const paymentTable = document.getElementById("paymentTable");

        paymentTable.innerHTML = "";

        if (payments.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 8;
            cell.textContent = "No payment records available.";

            row.appendChild(cell);
            paymentTable.appendChild(row);

            return;
        }

        payments.forEach(function (payment) {

            const row = document.createElement("tr");

            const reservation = payment.reservation;

            const bookingId = reservation
                ? reservation.bookingId
                : "Unknown Booking";

            const guestName = reservation && reservation.guest
                ? reservation.guest.firstName + " " + reservation.guest.lastName
                : "Unknown Guest";

            const paymentDate = new Date(payment.paymentDate)
                .toLocaleDateString("en-IE");

            row.innerHTML = `
                <td>${payment.paymentId}</td>
                <td>${bookingId}</td>
                <td>${guestName}</td>
                <td>€${Number(payment.amount).toFixed(2)}</td>
                <td>${payment.paymentMethod}</td>
                <td>${paymentDate}</td>
                <td>${payment.status}</td>
                <td></td>
            `;

            const actionCell = row.querySelector("td:last-child");

            // Create Edit button
            const editButton = document.createElement("button");

            editButton.textContent = "Edit";
            editButton.className = "edit-button";

            editButton.addEventListener("click", function () {
                editPayment(payment._id);
            });

            // Create Delete button
            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-button";

            deleteButton.addEventListener("click", function () {
                deletePayment(payment._id);
            });

            actionCell.appendChild(editButton);
            actionCell.appendChild(deleteButton);

            paymentTable.appendChild(row);

        });

    } catch (error) {

        console.error("Payment Error:", error);

        const paymentMessage = document.getElementById("paymentMessage");

        if (paymentMessage) {
            paymentMessage.textContent = error.message;
            paymentMessage.style.color = "red";
        }

    }

}


//  EDIT AN EXISTING PAYMENT

async function editPayment(id) {

    try {

        const response = await fetch(
            `http://localhost:3000/api/payments/${id}`
        );

        if (!response.ok) {
            throw new Error("Unable to retrieve payment information");
        }

        const payment = await response.json();

        editingPaymentId = id;

        await loadPaymentReservationOptions();

        document.getElementById("paymentFormTitle").textContent =
            "Edit Payment";

        document.getElementById("paymentReservation").value =
            payment.reservation._id;

        document.getElementById("paymentAmount").value = payment.amount;

        document.getElementById("paymentMethod").value =
            payment.paymentMethod;

        const paymentDate = new Date(payment.paymentDate);

        document.getElementById("paymentDate").value =
            paymentDate.getFullYear() + "-" +
            String(paymentDate.getMonth() + 1).padStart(2, "0") + "-" +
            String(paymentDate.getDate()).padStart(2, "0");

        document.getElementById("paymentStatus").value =
            payment.status;

        document.getElementById("paymentMessage").textContent = "";

        document.getElementById("paymentForm").style.display = "block";

    } catch (error) {

        console.error("Edit Payment Error:", error);

        document.getElementById("paymentMessage").textContent =
            error.message;

        document.getElementById("paymentMessage").style.color = "red";

    }

}


// DELETE A PAYMENT

async function deletePayment(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this payment?"
    );

    if (!confirmDelete) {
        return;
    }

    try {

        const response = await fetch(
            `http://localhost:3000/api/payments/${id}`,
            {
                method: "DELETE"
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to delete payment");
        }

        const paymentMessage = document.getElementById("paymentMessage");

        paymentMessage.textContent = result.message;
        paymentMessage.style.color = "green";

        await loadPayments();

    } catch (error) {

        const paymentMessage = document.getElementById("paymentMessage");

        paymentMessage.textContent = error.message;
        paymentMessage.style.color = "red";

        console.error("Delete Payment Error:", error);

    }

}

// Initialise payment management
document.addEventListener("DOMContentLoaded", function () {
    // Payment Management
    if (document.getElementById("paymentTable")) {

        loadPaymentReservationOptions();
        loadPayments();

        const paymentForm = document.getElementById("paymentForm");
        const addPaymentButton = document.getElementById("addPaymentButton");
        const cancelPaymentButton = document.getElementById("cancelPaymentButton");
        const paymentMessage = document.getElementById("paymentMessage");

        // Show the form for recording a payment
        addPaymentButton.addEventListener("click", async function () {

            editingPaymentId = null;

            paymentForm.reset();

            document.getElementById("paymentFormTitle").textContent =
                "Record New Payment";

            paymentMessage.textContent = "";

            await loadPaymentReservationOptions();

            paymentForm.style.display = "block";

        });

        // Hide the payment form
        cancelPaymentButton.addEventListener("click", function () {

            paymentForm.reset();

            paymentForm.style.display = "none";

            editingPaymentId = null;

            document.getElementById("paymentFormTitle").textContent =
                "Record New Payment";

            paymentMessage.textContent = "";

        });

        // Add or update a payment using POST or PUT
        paymentForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            try {

                const paymentData = {

                    reservation: document.getElementById("paymentReservation").value,

                    amount: Number(
                        document.getElementById("paymentAmount").value
                    ),

                    paymentMethod: document.getElementById("paymentMethod").value,

                    paymentDate: document.getElementById("paymentDate").value,

                    status: document.getElementById("paymentStatus").value

                };

                let url = "http://localhost:3000/api/payments";
                let method = "POST";

                if (editingPaymentId) {

                    url = `http://localhost:3000/api/payments/${editingPaymentId}`;
                    method = "PUT";

                }

                const response = await fetch(url, {

                    method: method,

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(paymentData)

                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || result.error || "Unable to save payment"
                    );
                }

                paymentMessage.textContent = result.message;
                paymentMessage.style.color = "green";

                paymentForm.reset();

                paymentForm.style.display = "none";

                editingPaymentId = null;

                document.getElementById("paymentFormTitle").textContent =
                    "Record New Payment";

                await loadPayments();

            } catch (error) {

                paymentMessage.textContent = error.message;
                paymentMessage.style.color = "red";

                console.error("Payment Form Error:", error);

            }

        });

    }
});
