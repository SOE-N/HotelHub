
// Store the ID of the guest currently being edited
let editingGuestId = null;

// LOAD GUEST STATISTICS

async function loadGuestStatistics() {

    try {

        const guestResponse = await fetch("http://localhost:3000/api/guests");
        const reservationResponse = await fetch("http://localhost:3000/api/reservations");

        if (!guestResponse.ok || !reservationResponse.ok) {
            throw new Error("Unable to load guest statistics");
        }

        const guests = await guestResponse.json();
        const reservations = await reservationResponse.json();

        // Calculate guest and reservation statistics
        const totalGuests = guests.length;

        const confirmedReservations = reservations.filter(
            reservation => reservation.status === "Confirmed"
        ).length;

        const pendingReservations = reservations.filter(
            reservation => reservation.status === "Pending"
        ).length;

        const cancelledReservations = reservations.filter(
            reservation => reservation.status === "Cancelled"
        ).length;

        // Display statistics
        document.getElementById("totalGuests").textContent = totalGuests;

        document.getElementById("confirmedReservations").textContent =
            confirmedReservations;

        document.getElementById("pendingReservations").textContent =
            pendingReservations;

        document.getElementById("cancelledReservations").textContent =
            cancelledReservations;

    } catch (error) {

        console.error("Guest Statistics Error:", error);

    }

}

// LOAD GUEST INFORMATION FROM MONGODB

async function loadGuests() {

    try {

        const response = await fetch("http://localhost:3000/api/guests");

        if (!response.ok) {
            throw new Error("Unable to retrieve guest information");
        }

        const guests = await response.json();

        const guestTable = document.getElementById("guestTable");

        guestTable.innerHTML = "";

        if (guests.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 6;
            cell.textContent = "No guest records available.";

            row.appendChild(cell);
            guestTable.appendChild(row);

            return;
        }

        guests.forEach(function (guest) {

            const row = document.createElement("tr");

            const guestIdCell = document.createElement("td");
            const firstNameCell = document.createElement("td");
            const lastNameCell = document.createElement("td");
            const emailCell = document.createElement("td");
            const phoneCell = document.createElement("td");
            const actionCell = document.createElement("td");

            guestIdCell.textContent = guest.guestId;
            firstNameCell.textContent = guest.firstName;
            lastNameCell.textContent = guest.lastName;
            emailCell.textContent = guest.email;
            phoneCell.textContent = guest.phone;

            // Create Edit button
            const editButton = document.createElement("button");

            editButton.textContent = "Edit";
            editButton.className = "edit-button";
            editButton.dataset.id = guest._id;

            editButton.addEventListener("click", async function () {

                try {

                    const response = await fetch(
                        `http://localhost:3000/api/guests/${guest._id}`
                    );

                    if (!response.ok) {
                        throw new Error("Unable to retrieve guest information");
                    }

                    const selectedGuest = await response.json();

                    editingGuestId = selectedGuest._id;

                    document.getElementById("guestFormTitle").textContent =
                        "Edit Guest";

                    document.getElementById("firstName").value =
                        selectedGuest.firstName;

                    document.getElementById("lastName").value =
                        selectedGuest.lastName;

                    document.getElementById("email").value =
                        selectedGuest.email;

                    document.getElementById("phone").value =
                        selectedGuest.phone;

                    document.getElementById("address").value =
                        selectedGuest.address;

                    document.getElementById("guestForm").style.display =
                        "block";

                } catch (error) {

                    console.error("Edit Guest Error:", error);

                }

            });

            // Create Delete button
            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-button";
            deleteButton.dataset.id = guest._id;

            deleteButton.addEventListener("click", async function () {

                const confirmDelete = confirm(
                    "Are you sure you want to delete this guest?"
                );

                if (!confirmDelete) {
                    return;
                }

                try {

                    const response = await fetch(
                        `http://localhost:3000/api/guests/${guest._id}`,
                        {
                            method: "DELETE"
                        }
                    );

                    const result = await response.json();

                    if (!response.ok) {
                        throw new Error(result.error || result.message);
                    }

                    const guestMessage =
                        document.getElementById("guestMessage");

                    guestMessage.textContent = result.message;
                    guestMessage.style.color = "green";

                    await loadGuests();
                    await loadGuestStatistics();

                } catch (error) {

                    const guestMessage =
                        document.getElementById("guestMessage");

                    guestMessage.textContent = error.message;
                    guestMessage.style.color = "red";

                    console.error("Delete Guest Error:", error);

                }

            });

            actionCell.appendChild(editButton);
            actionCell.appendChild(deleteButton);

            row.appendChild(guestIdCell);
            row.appendChild(firstNameCell);
            row.appendChild(lastNameCell);
            row.appendChild(emailCell);
            row.appendChild(phoneCell);
            row.appendChild(actionCell);

            guestTable.appendChild(row);

        });

    } catch (error) {

        console.error("Guest Error:", error);

    }

}

// INITIALISE GUEST MANAGEMENT

document.addEventListener("DOMContentLoaded", function () {

    if (document.getElementById("guestTable")) {

        loadGuests();
        loadGuestStatistics();

        const guestForm = document.getElementById("guestForm");
        const addGuestButton = document.getElementById("addGuestButton");
        const cancelGuestButton = document.getElementById("cancelGuestButton");
        const guestMessage = document.getElementById("guestMessage");

        // Show the form for adding a new guest
        addGuestButton.addEventListener("click", function () {

            editingGuestId = null;

            guestForm.reset();

            document.getElementById("guestFormTitle").textContent =
                "Add New Guest";

            guestMessage.textContent = "";

            guestForm.style.display = "block";

        });

        // Hide the guest form
        cancelGuestButton.addEventListener("click", function () {

            guestForm.style.display = "none";

            guestForm.reset();

            editingGuestId = null;

            document.getElementById("guestFormTitle").textContent =
                "Add New Guest";

            guestMessage.textContent = "";

        });

        // Add or update a guest using POST or PUT
        guestForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            try {

                const guestData = {

                    firstName: document.getElementById("firstName").value,
                    lastName: document.getElementById("lastName").value,
                    email: document.getElementById("email").value,
                    phone: document.getElementById("phone").value,
                    address: document.getElementById("address").value

                };

                let url = "http://localhost:3000/api/guests";
                let method = "POST";

                if (editingGuestId) {

                    url = `http://localhost:3000/api/guests/${editingGuestId}`;
                    method = "PUT";

                }

                const response = await fetch(url, {

                    method: method,

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(guestData)

                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.error || result.message);
                }

                guestMessage.textContent = result.message;
                guestMessage.style.color = "green";

                guestForm.reset();
                guestForm.style.display = "none";

                editingGuestId = null;

                document.getElementById("guestFormTitle").textContent =
                    "Add New Guest";

                await loadGuests();
                await loadGuestStatistics();

            } catch (error) {

                guestMessage.textContent = error.message;
                guestMessage.style.color = "red";

                console.error("Guest Form Error:", error);

            }

        });

    }

});
