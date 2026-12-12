
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const { testConnection } = require("./config/database");

// Import routes
const authRoutes = require("./routes/authRoutes");
const menuRoutes = require("./routes/menuRoutes");
const orderRoutes = require("./routes/orderRoutes");
const reservationRoutes = require("./routes/reservationRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");
const { initializeFeedbackTable } = require("./controllers/feedbackController");
const app = express();

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Welcome to Urban Taste API!"
    });
});

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Urban Taste backend is running!"
    });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/feedback", feedbackRoutes);
// Start server
const startServer = async () => {
    try {
        await testConnection();
        await initializeFeedbackTable();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Urban Taste server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server could not start:", error.message);
        process.exit(1);
    }
};

startServer();
