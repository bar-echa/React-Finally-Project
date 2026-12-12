
import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:5000/api",
    headers: {
        "Content-Type": "application/json"
    }
});

// Authentication
export const registerUser = (data) =>
    API.post("/auth/register", data);

export const loginUser = (data) =>
    API.post("/auth/login", data);

// Menu
export const getMenu = () =>
    API.get("/menu");

export const addMenuItem = (data, token) =>
    API.post("/menu", data, {
        headers: { Authorization: `Bearer ${token}` }
    });

export const updateMenuItem = (id, data, token) =>
    API.put(`/menu/${id}`, data, {
        headers: { Authorization: `Bearer ${token}` }
    });

export const deleteMenuItem = (id, token) =>
    API.delete(`/menu/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
    });

// Orders
export const createOrder = (data) =>
    API.post("/orders", data);

export const getOrders = (token) =>
    API.get("/orders", {
        headers: { Authorization: `Bearer ${token}` }
    });

export const updateOrderStatus = (id, status, token) =>
    API.put(`/orders/${id}/status`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
    });

// Reservations
export const createReservation = (data) =>
    API.post("/reservations", data);

export const getReservations = (token) =>
    API.get("/reservations", {
        headers: { Authorization: `Bearer ${token}` }
    });

export const updateReservationStatus = (id, status, token) =>
    API.put(`/reservations/${id}/status`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
    });

// Customer feedback
export const createFeedback = (data) =>
    API.post("/feedback", data);

export const getFeedback = (token) =>
    API.get("/feedback", {
        headers: { Authorization: `Bearer ${token}` }
    });

export default API;
