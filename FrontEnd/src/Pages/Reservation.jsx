
import { useState } from "react";
import "../styles/reservation.css";
import { createReservation } from "../services/api";

function Reservation({ setPage, reservations = [], setReservations }) {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    date: "",
    time: "",
    guests: "2",
    eventType: "Regular Dining",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
    setError("");
  };

  // Get today's date using local time
  const getToday = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const today = getToday();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!formData.name.trim() || !formData.phone.trim()) {
      setError("Please enter your name and phone number.");
      return;
    }

    if (!formData.date || formData.date < today) {
      setError("Please select today or a future reservation date.");
      return;
    }

    if (!formData.time) {
      setError("Please select a reservation time.");
      return;
    }

    const guests = Number(formData.guests);

    if (!Number.isInteger(guests) || guests < 1 || guests > 30) {
      setError("The number of guests must be between 1 and 30.");
      return;
    }

    try {
      setSubmitting(true);

      // Send reservation to the backend
      const reservationData = {
        customer_name: formData.name.trim(),
        phone: formData.phone.trim(),
        reservation_date: formData.date,
        reservation_time: formData.time,
        guests,
        event_type: formData.eventType,
      };

      const response = await createReservation(reservationData);

      if (!response.data.success) {
        throw new Error(
          response.data.message || "Reservation could not be submitted."
        );
      }

      // Support common response formats from the backend
      const savedReservation = response.data.reservation || {};
      const reservationId =
        savedReservation.id ||
        response.data.reservationId ||
        response.data.id;

      const newReservation = {
        id: reservationId,
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        date: formData.date,
        time: formData.time,
        guests,
        eventType: formData.eventType,
        status: savedReservation.status || "Pending",
        createdAt: new Date().toISOString(),
      };

      // Update local state for the current admin dashboard
      if (setReservations) {
        setReservations((previous) => [
          ...previous,
          newReservation,
        ]);
      }

      setMessage(
        reservationId
          ? `Reservation submitted successfully! Your reference is #${reservationId}.`
          : "Reservation submitted successfully! Your request is awaiting confirmation."
      );

      // Clear the form only after successful database submission
      setFormData({
        name: "",
        phone: "",
        date: "",
        time: "",
        guests: "2",
        eventType: "Regular Dining",
      });

    } catch (err) {
      console.error("Reservation submission error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to submit your reservation. Please try again."
      );

    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="reservation-page">
      <div className="reservation-header">
        <span>URBAN TABLE</span>
        <h1>Reserve Your Table</h1>
        <p>
          Join us for a memorable dining experience.
          Book your table using the form below.
        </p>
      </div>

      <div className="reservation-container">
        <form
          className="reservation-form"
          onSubmit={handleSubmit}
        >
          <h2>Reservation Details</h2>

          <div className="reservation-field">
            <label htmlFor="reservation-name">
              Full Name
            </label>

            <input
              id="reservation-name"
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="reservation-field">
            <label htmlFor="reservation-phone">
              Phone Number
            </label>

            <input
              id="reservation-phone"
              type="tel"
              name="phone"
              placeholder="Enter your phone number"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>

          <div className="reservation-row">
            <div className="reservation-field">
              <label htmlFor="reservation-date">
                Reservation Date
              </label>

              <input
                id="reservation-date"
                type="date"
                name="date"
                min={today}
                value={formData.date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="reservation-field">
              <label htmlFor="reservation-time">
                Reservation Time
              </label>

              <input
                id="reservation-time"
                type="time"
                name="time"
                value={formData.time}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="reservation-row">
            <div className="reservation-field">
              <label htmlFor="reservation-guests">
                Number of Guests
              </label>

              <input
                id="reservation-guests"
                type="number"
                name="guests"
                min="1"
                max="30"
                value={formData.guests}
                onChange={handleChange}
                required
              />
            </div>

            <div className="reservation-field">
              <label htmlFor="reservation-event">
                Event Type
              </label>

              <select
                id="reservation-event"
                name="eventType"
                value={formData.eventType}
                onChange={handleChange}
                required
              >
                <option value="Regular Dining">
                  Regular Dining
                </option>

                <option value="Birthday Party">
                  Birthday Party
                </option>

                <option value="Corporate Gathering">
                  Corporate Gathering
                </option>

                <option value="Anniversary">
                  Anniversary
                </option>

                <option value="Private Event">
                  Private Event
                </option>
              </select>
            </div>
          </div>

          {error && (
            <div className="reservation-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="reservation-submit"
            disabled={submitting}
          >
            {submitting
              ? "Submitting Reservation..."
              : "Request Reservation"}
          </button>

          {message && (
            <div className="reservation-success">
              {message}
            </div>
          )}
        </form>

        <aside className="reservation-information">
          <h2>Plan Your Visit</h2>

          <p>
            We look forward to welcoming you to Urban Table.
            Submit your request and our team can confirm
            your reservation.
          </p>

          <div className="reservation-info-item">
            <strong>01 — Choose your date</strong>
            <span>Select the day you would like to visit.</span>
          </div>

          <div className="reservation-info-item">
            <strong>02 — Tell us your party size</strong>
            <span>Let us know how many guests are joining.</span>
          </div>

          <div className="reservation-info-item">
            <strong>03 — Await confirmation</strong>
            <span>
              Your request will appear in our reservation
              management dashboard.
            </span>
          </div>
        </aside>
      </div>

      <div className="reservation-navigation">
        <button onClick={() => setPage("menu")}>
          ← Back to Menu
        </button>

        <button onClick={() => setPage("admin")}>
          Admin Dashboard
        </button>
      </div>
    </div>
  );
}

export default Reservation;
