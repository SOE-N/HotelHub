
let editingReservationId = null;


// CALCULATE RESERVATION TOTAL AUTOMATICALLY

function calculateTotalAmount() {

    const roomSelect = document.getElementById("reservationRoom");
    const checkIn = document.getElementById("checkIn").value;
    const checkOut = document.getElementById("checkOut").value;
    const totalAmount = document.getElementById("totalAmount");

    const selectedRoom = roomSelect.options[roomSelect.selectedIndex];

    if (!selectedRoom || !selectedRoom.value || !checkIn || !checkOut) {
        totalAmount.value = "";
        return;
    }

    const pricePerNight = Number(selectedRoom.dataset.price);

    const startDate = new Date(checkIn);
    const endDate = new Date(checkOut);

    const numberOfNights =
        (endDate - startDate) / (1000 * 60 * 60 * 24);

    if (
        !Number.isFinite(pricePerNight) ||
        numberOfNights <= 0 ||
        !Number.isFinite(numberOfNights)
    ) {
        totalAmount.value = "";
        return;
    }

    const total = pricePerNight * numberOfNights;

    totalAmount.value = total.toFixed(2);
}


// LOAD GUEST AND ROOM OPTIONS

async function loadReservationOptions(currentRoomId = null) {

    try {

        const guestResponse = await fetch("http://localhost:3000/api/guests");
        const roomResponse = await fetch("http://localhost:3000/api/rooms");

        if (!guestResponse.ok || !roomResponse.ok) {
            throw new Error("Unable to load guests or rooms");
        }

        const guests = await guestResponse.json();
        const rooms = await roomResponse.json();

        const guestSelect = document.getElementById("reservationGuest");
        const roomSelect = document.getElementById("reservationRoom");

        guestSelect.innerHTML = '<option value="">Select Guest</option>';

        guests.forEach(function (guest) {

            const option = document.createElement("option");

            option.value = guest._id;
            option.textContent = guest.firstName + " " + guest.lastName;

            guestSelect.appendChild(option);

        });

        roomSelect.innerHTML = '<option value="">Select Room</option>';

        rooms.forEach(function (room) {

            // Show available rooms and the room currently being edited

            if (room.status === "Available" || room._id === currentRoomId) {

                const option = document.createElement("option");

                option.value = room._id;
                option.dataset.price = room.pricePerNight;

                option.textContent = "Room " + room.roomNumber +
                    " - " + room.roomType +
                    " (€" + room.pricePerNight + ")";

                roomSelect.appendChild(option);

            }

        });

    } catch (error) {

        console.error("Reservation Options Error:", error);

    }

}


// LOAD RESERVATIONS FROM MONGODB

async function loadReservations() {

    try {

        const response = await fetch("http://localhost:3000/api/reservations");

        if (!response.ok) {
            throw new Error("Unable to retrieve reservations");
        }

        const reservations = await response.json();

        const reservationTable =
            document.getElementById("reservationTable");

        reservationTable.innerHTML = "";

        let confirmed = 0;
        let pending = 0;
        let cancelled = 0;

        if (reservations.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 8;
            cell.textContent = "No reservation records available.";

            row.appendChild(cell);
            reservationTable.appendChild(row);

        }

        reservations.forEach(function (reservation) {

            if (reservation.status === "Confirmed") confirmed++;
            if (reservation.status === "Pending") pending++;
            if (reservation.status === "Cancelled") cancelled++;

            const row = document.createElement("tr");

            const guestName = reservation.guest
                ? reservation.guest.firstName + " " +
                  reservation.guest.lastName
                : "Unknown Guest";

            const roomNumber = reservation.room
                ? reservation.room.roomNumber
                : "Unknown Room";

            const checkIn = new Date(reservation.checkIn)
                .toLocaleDateString("en-IE");

            const checkOut = new Date(reservation.checkOut)
                .toLocaleDateString("en-IE");

            row.innerHTML = `
                <td>${reservation.bookingId}</td>
                <td>${guestName}</td>
                <td>${roomNumber}</td>
                <td>${checkIn}</td>
                <td>${checkOut}</td>
                <td>€${Number(reservation.totalAmount).toFixed(2)}</td>
                <td>${reservation.status}</td>
                <td></td>
            `;

            const actionCell = row.querySelector("td:last-child");

            // Create Edit button

            const editButton = document.createElement("button");

            editButton.textContent = "Edit";
            editButton.className = "edit-button";

            editButton.addEventListener("click", function () {
                editReservation(reservation._id);
            });

            // Create Cancel button

            const cancelButton = document.createElement("button");

            cancelButton.textContent = "Cancel";
            cancelButton.className = "delete-button";

            cancelButton.disabled = reservation.status === "Cancelled";

            cancelButton.addEventListener("click", function () {
                cancelReservation(reservation._id);
            });

            actionCell.appendChild(editButton);
            actionCell.appendChild(cancelButton);

            reservationTable.appendChild(row);

        });

        // Update reservation statistics

        document.getElementById("totalReservations").textContent =
            reservations.length;

        document.getElementById("confirmedReservations").textContent =
            confirmed;

        document.getElementById("pendingReservations").textContent =
            pending;

        document.getElementById("cancelledReservations").textContent =
            cancelled;

    } catch (error) {

        console.error("Reservation Error:", error);

        const reservationMessage =
            document.getElementById("reservationMessage");

        if (reservationMessage) {
            reservationMessage.textContent = error.message;
            reservationMessage.style.color = "red";
        }

    }

}


// EDIT AN EXISTING RESERVATION

async function editReservation(id) {

    try {

        const response = await fetch(
            `http://localhost:3000/api/reservations/${id}`
        );

        if (!response.ok) {
            throw new Error("Unable to retrieve reservation information");
        }

        const reservation = await response.json();

        editingReservationId = id;

        // Handle missing guest or room references safely

        const currentGuestId = reservation.guest
            ? reservation.guest._id
            : "";

        const currentRoomId = reservation.room
            ? reservation.room._id
            : null;

        // Load guest and room options

        await loadReservationOptions(currentRoomId);

        document.getElementById("reservationFormTitle").textContent =
            "Edit Reservation";

        // Select existing guest if available

        document.getElementById("reservationGuest").value =
            currentGuestId;

        // Select existing room if available

        document.getElementById("reservationRoom").value =
            currentRoomId || "";

        document.getElementById("checkIn").value =
            reservation.checkIn.substring(0, 10);

        document.getElementById("checkOut").value =
            reservation.checkOut.substring(0, 10);

        // Automatically calculate the total

        calculateTotalAmount();

        document.getElementById("reservationStatus").value =
            reservation.status;

        const reservationMessage =
            document.getElementById("reservationMessage");

        if (!reservation.guest || !reservation.room) {

            reservationMessage.textContent =
                "This reservation has missing guest or room information. Please select both again.";

            reservationMessage.style.color = "orange";

        } else {

            reservationMessage.textContent = "";

        }

        document.getElementById("reservationForm").style.display =
            "block";

    } catch (error) {

        console.error("Edit Reservation Error:", error);

        document.getElementById("reservationMessage").textContent =
            error.message;

        document.getElementById("reservationMessage").style.color =
            "red";

    }

}


// CANCEL A RESERVATION

async function cancelReservation(id) {

    const confirmCancel = confirm(
        "Are you sure you want to cancel this reservation?"
    );

    if (!confirmCancel) {
        return;
    }

    try {

        // Retrieve the selected reservation

        const response = await fetch(
            `http://localhost:3000/api/reservations/${id}`
        );

        if (!response.ok) {
            throw new Error("Unable to retrieve reservation");
        }

        const reservation = await response.json();

        // Check guest and room references

        if (!reservation.guest || !reservation.room) {

            throw new Error(
                "Cannot cancel this reservation because its guest or room reference is missing. Please repair the reservation first."
            );

        }

        // Update reservation status to Cancelled

        const updateResponse = await fetch(
            `http://localhost:3000/api/reservations/${id}`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    guest: reservation.guest._id,
                    room: reservation.room._id,
                    checkIn: reservation.checkIn,
                    checkOut: reservation.checkOut,
                    totalAmount: reservation.totalAmount,
                    status: "Cancelled"
                })
            }
        );

        const result = await updateResponse.json();

        if (!updateResponse.ok) {
            throw new Error(result.message || "Unable to cancel reservation");
        }

        const reservationMessage =
            document.getElementById("reservationMessage");

        reservationMessage.textContent =
            "Reservation cancelled successfully.";

        reservationMessage.style.color = "green";

        await loadReservations();

    } catch (error) {

        const reservationMessage =
            document.getElementById("reservationMessage");

        reservationMessage.textContent = error.message;
        reservationMessage.style.color = "red";

        console.error("Cancel Reservation Error:", error);

    }

}


// INITIALISE RESERVATION MANAGEMENT

document.addEventListener("DOMContentLoaded", function () {

    if (document.getElementById("reservationTable")) {

        loadReservationOptions();
        loadReservations();

        const reservationForm =
            document.getElementById("reservationForm");

        const addReservationButton =
            document.getElementById("addReservationButton");

        const cancelReservationButton =
            document.getElementById("cancelReservationButton");

        const reservationMessage =
            document.getElementById("reservationMessage");


        // Automatically calculate the total when room or dates change

        document.getElementById("reservationRoom")
            .addEventListener("change", calculateTotalAmount);

        document.getElementById("checkIn")
            .addEventListener("change", calculateTotalAmount);

        document.getElementById("checkOut")
            .addEventListener("change", calculateTotalAmount);


        // Show the form for creating a reservation

        addReservationButton.addEventListener("click", async function () {

            editingReservationId = null;

            reservationForm.reset();

            document.getElementById("reservationFormTitle").textContent =
                "Create New Reservation";

            reservationMessage.textContent = "";

            await loadReservationOptions();

            reservationForm.style.display = "block";

        });


        // Hide the reservation form

        cancelReservationButton.addEventListener("click", function () {

            reservationForm.reset();

            reservationForm.style.display = "none";

            editingReservationId = null;

            document.getElementById("reservationFormTitle").textContent =
                "Create New Reservation";

            reservationMessage.textContent = "";

        });


        // Create or update a reservation

        reservationForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            // Validate reservation dates

            const checkIn = document.getElementById("checkIn").value;
            const checkOut = document.getElementById("checkOut").value;

            if (!checkIn || !checkOut || new Date(checkOut) <= new Date(checkIn)) {

                reservationMessage.textContent =
                    "Check-out date must be after check-in date.";

                reservationMessage.style.color = "red";

                return;
            }

            try {

                // Calculate the latest total before submitting

                calculateTotalAmount();

                const reservationData = {

                    guest: document.getElementById("reservationGuest").value,

                    room: document.getElementById("reservationRoom").value,

                    checkIn: checkIn,
                    checkOut: checkOut,

                    totalAmount: Number(
                        document.getElementById("totalAmount").value
                    ),

                    status: document.getElementById("reservationStatus").value

                };

                // Validate guest and room selection

                if (!reservationData.guest || !reservationData.room) {

                    throw new Error(
                        "Please select both a guest and a room."
                    );

                }

                if (
                    !Number.isFinite(reservationData.totalAmount) ||
                    reservationData.totalAmount <= 0
                ) {
                    throw new Error(
                        "Unable to calculate the reservation total. Please check the room and dates."
                    );
                }

                let url = "http://localhost:3000/api/reservations";
                let method = "POST";

                if (editingReservationId) {

                    url = `http://localhost:3000/api/reservations/${editingReservationId}`;
                    method = "PUT";

                }

                const response = await fetch(url, {

                    method: method,

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(reservationData)

                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message || "Unable to save reservation");
                }

                reservationMessage.textContent = result.message;
                reservationMessage.style.color = "green";

                reservationForm.reset();

                reservationForm.style.display = "none";

                editingReservationId = null;

                document.getElementById("reservationFormTitle").textContent =
                    "Create New Reservation";

                await loadReservations();

            } catch (error) {

                reservationMessage.textContent = error.message;
                reservationMessage.style.color = "red";

                console.error("Reservation Form Error:", error);

            }

        });

    }

});
