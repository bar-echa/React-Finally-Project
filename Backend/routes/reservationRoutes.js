
const express = require("express");
const router = express.Router();

const {
    createReservation,
    getReservations,
    updateReservationStatus
} = require("../controllers/reservationController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

router.post("/", createReservation);

router.get("/", protect, adminOnly, getReservations);

router.put("/:id/status", protect, adminOnly, updateReservationStatus);

module.exports = router;
