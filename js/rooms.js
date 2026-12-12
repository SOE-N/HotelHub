
// Store the ID of the room currently being edited
let editingRoomId = null;

// LOAD ROOM INFORMATION FROM MONGODB
async function loadRooms() {

    try {

        const response = await fetch("http://localhost:3000/api/rooms");

        if (!response.ok) {
            throw new Error("Unable to retrieve room information");
        }

        const rooms = await response.json();

        const roomTable = document.getElementById("roomTable");

        roomTable.innerHTML = "";

        if (rooms.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 6;
            cell.textContent = "No room records available.";

            row.appendChild(cell);
            roomTable.appendChild(row);

        }

        rooms.forEach(function (room) {

            const row = document.createElement("tr");

            const roomNumberCell = document.createElement("td");
            const roomTypeCell = document.createElement("td");
            const priceCell = document.createElement("td");
            const capacityCell = document.createElement("td");
            const statusCell = document.createElement("td");
            const actionCell = document.createElement("td");

            roomNumberCell.textContent = room.roomNumber;
            roomTypeCell.textContent = room.roomType;

            priceCell.textContent = new Intl.NumberFormat("en-IE", {
                style: "currency",
                currency: "EUR"
            }).format(room.pricePerNight);

            capacityCell.textContent =
                room.capacity + (room.capacity === 1 ? " Person" : " People");

            statusCell.textContent = room.status;

            // Create Edit button
            const editButton = document.createElement("button");

            editButton.textContent = "Edit";
            editButton.className = "edit-button";

            editButton.addEventListener("click", async function () {

                try {

                    const response = await fetch(
                        `http://localhost:3000/api/rooms/${room._id}`
                    );

                    if (!response.ok) {
                        throw new Error("Unable to retrieve room information");
                    }

                    const selectedRoom = await response.json();

                    editingRoomId = selectedRoom._id;

                    document.getElementById("roomFormTitle").textContent =
                        "Edit Room";

                    document.getElementById("roomNumber").value =
                        selectedRoom.roomNumber;

                    document.getElementById("roomType").value =
                        selectedRoom.roomType;

                    document.getElementById("pricePerNight").value =
                        selectedRoom.pricePerNight;

                    document.getElementById("capacity").value =
                        selectedRoom.capacity;

                    document.getElementById("roomStatus").value =
                        selectedRoom.status;

                    document.getElementById("roomForm").style.display =
                        "block";

                    document.getElementById("roomMessage").textContent = "";

                } catch (error) {

                    console.error("Edit Room Error:", error);

                    const roomMessage =
                        document.getElementById("roomMessage");

                    roomMessage.textContent = error.message;
                    roomMessage.style.color = "red";

                }

            });

            // Create Delete button
            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-button";

            deleteButton.addEventListener("click", async function () {

                const confirmDelete = confirm(
                    "Are you sure you want to delete this room?"
                );

                if (!confirmDelete) {
                    return;
                }

                try {

                    const response = await fetch(
                        `http://localhost:3000/api/rooms/${room._id}`,
                        {
                            method: "DELETE"
                        }
                    );

                    const result = await response.json();

                    if (!response.ok) {
                        throw new Error(result.message || result.error);
                    }

                    const roomMessage =
                        document.getElementById("roomMessage");

                    roomMessage.textContent = result.message;
                    roomMessage.style.color = "green";

                    await loadRooms();

                } catch (error) {

                    const roomMessage =
                        document.getElementById("roomMessage");

                    roomMessage.textContent = error.message;
                    roomMessage.style.color = "red";

                    console.error("Delete Room Error:", error);

                }

            });

            actionCell.appendChild(editButton);
            actionCell.appendChild(deleteButton);

            row.appendChild(roomNumberCell);
            row.appendChild(roomTypeCell);
            row.appendChild(priceCell);
            row.appendChild(capacityCell);
            row.appendChild(statusCell);
            row.appendChild(actionCell);

            roomTable.appendChild(row);

        });

        // Update room statistics
        document.getElementById("totalRoomCount").textContent =
            rooms.length;

        document.getElementById("availableRoomCount").textContent =
            rooms.filter(room => room.status === "Available").length;

        document.getElementById("occupiedRoomCount").textContent =
            rooms.filter(room => room.status === "Occupied").length;

        document.getElementById("maintenanceRoomCount").textContent =
            rooms.filter(room => room.status === "Maintenance").length;

    } catch (error) {

        console.error("Room Error:", error);

        const roomMessage = document.getElementById("roomMessage");

        if (roomMessage) {
            roomMessage.textContent = error.message;
            roomMessage.style.color = "red";
        }

    }

}

// INITIALISE ROOM MANAGEMENT
document.addEventListener("DOMContentLoaded", function () {

    if (document.getElementById("roomTable")) {

        loadRooms();

        const roomForm = document.getElementById("roomForm");
        const addRoomButton = document.getElementById("addRoomButton");
        const cancelRoomButton = document.getElementById("cancelRoomButton");
        const roomMessage = document.getElementById("roomMessage");
        const saveRoomButton = document.getElementById("saveRoomButton");

        // Show the form for adding a new room
        addRoomButton.addEventListener("click", function () {

            editingRoomId = null;

            roomForm.reset();

            document.getElementById("roomFormTitle").textContent =
                "Add New Room";

            roomMessage.textContent = "";

            roomForm.style.display = "block";

        });

        // Hide the room form
        cancelRoomButton.addEventListener("click", function () {

            roomForm.style.display = "none";

            roomForm.reset();

            editingRoomId = null;

            document.getElementById("roomFormTitle").textContent =
                "Add New Room";

            roomMessage.textContent = "";

        });

        // Add or update a room using POST or PUT
        roomForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            saveRoomButton.disabled = true;

            try {

                const roomData = {

                    roomNumber: Number(
                        document.getElementById("roomNumber").value
                    ),

                    roomType: document.getElementById("roomType").value,

                    pricePerNight: Number(
                        document.getElementById("pricePerNight").value
                    ),

                    capacity: Number(
                        document.getElementById("capacity").value
                    ),

                    status: document.getElementById("roomStatus").value

                };

                let url = "http://localhost:3000/api/rooms";
                let method = "POST";

                if (editingRoomId) {

                    url = `http://localhost:3000/api/rooms/${editingRoomId}`;
                    method = "PUT";

                }

                const response = await fetch(url, {

                    method: method,

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(roomData)

                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.error || result.message);
                }

                roomMessage.textContent = result.message;
                roomMessage.style.color = "green";

                roomForm.reset();
                roomForm.style.display = "none";

                editingRoomId = null;

                document.getElementById("roomFormTitle").textContent =
                    "Add New Room";

                await loadRooms();

            } catch (error) {

                roomMessage.textContent = error.message;
                roomMessage.style.color = "red";

                console.error("Room Form Error:", error);

            } finally {

                saveRoomButton.disabled = false;

            }

        });

    }

});
