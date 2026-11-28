
const { pool } = require("../config/database");

// CREATE RESERVATION
const createReservation = async (req, res) => {
    try {
        const {
            customer_name,
            phone,
            reservation_date,
            reservation_time,
            guests,
            event_type
        } = req.body;

        if (!customer_name || !phone || !reservation_date ||
            !reservation_time || !guests) {
            return res.status(400).json({
                success: false,
                message: "Please complete all required fields."
            });
        }

        const guestCount = Number(guests);

        if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 30) {
            return res.status(400).json({
                success: false,
                message: "Guest count must be between 1 and 30."
            });
        }

        const [result] = await pool.execute(
            `INSERT INTO reservations
            (customer_name, phone, reservation_date,
             reservation_time, guests, event_type, status)
            VALUES (?, ?, ?, ?, ?, ?, 'Pending')`,
            [
                customer_name,
                phone,
                reservation_date,
                reservation_time,
                guestCount,
                event_type || "Regular"
            ]
        );

        res.status(201).json({
            success: true,
            message: "Reservation submitted successfully!",
            reservationId: result.insertId
        });

    } catch (error) {
        console.error("Reservation error:", error);

        res.status(500).json({
            success: false,
            message: "Could not create reservation."
        });
    }
};


// GET ALL RESERVATIONS (ADMIN)
const getReservations = async (req, res) => {
    try {
        const [reservations] = await pool.execute(
            `SELECT * FROM reservations
             ORDER BY reservation_date DESC, reservation_time DESC`
        );

        res.json({
            success: true,
            count: reservations.length,
            reservations
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Could not retrieve reservations."
        });
    }
};


// UPDATE RESERVATION STATUS (ADMIN)
const updateReservationStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Pending",
            "Confirmed",
            "Cancelled",
            "Completed"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid reservation status."
            });
        }

        const [result] = await pool.execute(
            "UPDATE reservations SET status = ? WHERE id = ?",
            [status, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Reservation not found."
            });
        }

        res.json({
            success: true,
            message: "Reservation status updated successfully!"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Could not update reservation."
        });
    }
};


module.exports = {
    createReservation,
    getReservations,
    updateReservationStatus
};
