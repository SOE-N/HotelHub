// Dashboard chart variables
let roomChart = null;
let reservationChart = null;
let paymentChart = null;

// 1. LOAD DASHBOARD INFORMATION

async function loadDashboard() {

    try {

        // Retrieve information from MongoDB
        const roomResponse = await fetch("http://localhost:3000/api/rooms");
        const paymentResponse = await fetch("http://localhost:3000/api/payments");
        const reservationResponse = await fetch("http://localhost:3000/api/reservations");

        if (!roomResponse.ok || !paymentResponse.ok || !reservationResponse.ok) {
            throw new Error("Unable to load dashboard information");
        }

        const rooms = await roomResponse.json();
        const payments = await paymentResponse.json();
        const reservations = await reservationResponse.json();

        // Create dashboard charts
        createRoomChart(rooms);
        createReservationChart(reservations);
        createPaymentChart(payments);

        // Calculate room statistics
        const totalRooms = rooms.length;

        const occupiedRooms = rooms.filter(
            room => room.status === "Occupied"
        ).length;

        const availableRooms = rooms.filter(
            room => room.status === "Available"
        ).length;

        // Calculate total revenue from paid payments
        const totalRevenue = payments
            .filter(payment => payment.status === "Paid")
            .reduce((total, payment) => total + payment.amount, 0);

        // Display dashboard information
        document.getElementById("totalRooms").textContent = totalRooms;
        document.getElementById("occupiedRooms").textContent = occupiedRooms;
        document.getElementById("availableRooms").textContent = availableRooms;

        document.getElementById("totalRevenue").textContent =
            new Intl.NumberFormat("en-IE", {
                style: "currency",
                currency: "EUR"
            }).format(totalRevenue);

    } catch (error) {

        console.error("Dashboard Error:", error);

    }

}

// Create Room Availability Doughnut Chart

function createRoomChart(rooms) {

    // Count rooms according to their status
    const availableRooms = rooms.filter(
        room => room.status === "Available"
    ).length;

    const occupiedRooms = rooms.filter(
        room => room.status === "Occupied"
    ).length;

    const maintenanceRooms = rooms.filter(
        room => room.status === "Maintenance"
    ).length;

    // Get the chart canvas from HTML
    const ctx = document.getElementById("roomChart");

    if (!ctx || typeof Chart === "undefined") {
        return;
    }

    // Remove the previous chart before creating a new one
    if (roomChart) {
        roomChart.destroy();
    }

    // Create the doughnut chart
    roomChart = new Chart(ctx, {

        type: "doughnut",

        data: {
            labels: ["Available", "Occupied", "Maintenance"],

            datasets: [{
                label: "Number of Rooms",

                data: [
                    availableRooms,
                    occupiedRooms,
                    maintenanceRooms
                ],

                backgroundColor: [
                    "#22c55e",
                    "#3b82f6",
                    "#ef4444"
                ],

                borderWidth: 2
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }

    });
}

// Create Reservation Status Bar Chart

function createReservationChart(reservations) {

    // Count reservations according to their status
    const confirmed = reservations.filter(
        reservation => reservation.status === "Confirmed"
    ).length;

    const pending = reservations.filter(
        reservation => reservation.status === "Pending"
    ).length;

    const cancelled = reservations.filter(
        reservation => reservation.status === "Cancelled"
    ).length;

    // Get the chart canvas from HTML
    const ctx = document.getElementById("reservationChart");

    if (!ctx || typeof Chart === "undefined") {
        return;
    }

    // Remove the previous chart before creating a new one
    if (reservationChart) {
        reservationChart.destroy();
    }

    // Create the bar chart
    reservationChart = new Chart(ctx, {

        type: "bar",

        data: {
            labels: ["Confirmed", "Pending", "Cancelled"],

            datasets: [{
                label: "Number of Reservations",

                data: [confirmed, pending, cancelled],

                backgroundColor: [
                    "#22c55e",
                    "#f59e0b",
                    "#ef4444"
                ],

                borderWidth: 1
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            },

            plugins: {
                legend: {
                    display: false
                }
            }
        }

    });

}

// Create Payment Method Doughnut Chart

function createPaymentChart(payments) {

    // Count payments according to their method
    const cash = payments.filter(
        payment => payment.paymentMethod === "Cash"
    ).length;

    const creditCard = payments.filter(
        payment => payment.paymentMethod === "Credit Card"
    ).length;

    const debitCard = payments.filter(
        payment => payment.paymentMethod === "Debit Card"
    ).length;

    const bankTransfer = payments.filter(
        payment => payment.paymentMethod === "Bank Transfer"
    ).length;

    // Get the chart canvas from HTML
    const ctx = document.getElementById("paymentChart");

    if (!ctx || typeof Chart === "undefined") {
        return;
    }

    // Remove the previous chart before creating a new one
    if (paymentChart) {
        paymentChart.destroy();
    }

    // Create the doughnut chart
    paymentChart = new Chart(ctx, {

        type: "doughnut",

        data: {
            labels: ["Cash", "Credit Card", "Debit Card", "Bank Transfer"],

            datasets: [{
                label: "Number of Payments",

                data: [
                    cash,
                    creditCard,
                    debitCard,
                    bankTransfer
                ],

                backgroundColor: [
                    "#22c55e",
                    "#3b82f6",
                    "#f59e0b",
                    "#8b5cf6"
                ],

                borderWidth: 2
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }

    });

}


// Load recent reservations and guests
async function loadRecentTables() {

    try {
        const reservationResponse = await fetch("http://localhost:3000/api/reservations");
        const guestResponse = await fetch("http://localhost:3000/api/guests");

        if (!reservationResponse.ok || !guestResponse.ok) {
            throw new Error("Unable to load recent information");
        }

        const reservations = await reservationResponse.json();
        const guests = await guestResponse.json();

        // Display recent reservations
        const reservationTable = document.getElementById("reservationTable");

        reservationTable.innerHTML = "";

        reservations.forEach(function (reservation) {

            const row = document.createElement("tr");

            const guestName = reservation.guest
                ? reservation.guest.firstName + " " + reservation.guest.lastName
                : "Unknown Guest";

            const roomNumber = reservation.room
                ? reservation.room.roomNumber
                : "Unknown Room";

            row.innerHTML = `
                <td>${reservation.bookingId}</td>
                <td>${guestName}</td>
                <td>${roomNumber}</td>
                <td>${new Date(reservation.checkIn).toLocaleDateString("en-IE")}</td>
                <td>${new Date(reservation.checkOut).toLocaleDateString("en-IE")}</td>
                <td>${reservation.status}</td>
            `;

            reservationTable.appendChild(row);

        });

        // Display recent guests
        const guestTable = document.getElementById("guestTable");

        guestTable.innerHTML = "";

        guests.forEach(function (guest) {

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${guest.guestId}</td>
                <td>${guest.firstName} ${guest.lastName}</td>
                <td>${guest.email}</td>
                <td>${guest.phone}</td>
            `;

            guestTable.appendChild(row);

        });

    } catch (error) {
        console.error("Dashboard Tables Error:", error);
    }

}

// Initialise dashboard
document.addEventListener("DOMContentLoaded", function () {
    // Dashboard
    if (document.getElementById("totalRooms")) {
        loadDashboard();
        loadRecentTables();
    }
});
