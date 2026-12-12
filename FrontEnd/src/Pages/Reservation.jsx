
import { useState } from "react";
import "../styles/reservation.css";
import { createReservation } from "../services/api";
import { translations } from "../services/translations";
import LanguagePicker from "../Components/LanguagePicker";

function Reservation({
  setPage,
  setReservations,
  language,
  setLanguage,
}) {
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
  const text = translations[language].reservation;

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
      setError(text.nameRequired);
      return;
    }

    if (!formData.date || formData.date < today) {
      setError(text.dateRequired);
      return;
    }

    if (!formData.time) {
      setError(text.timeRequired);
      return;
    }

    const guests = Number(formData.guests);

    if (!Number.isInteger(guests) || guests < 1 || guests > 30) {
      setError(text.guestsRange);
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
          ? `${text.submitted} ${text.reference} #${reservationId}.`
          : `${text.submitted} ${text.awaitingConfirmation}`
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
        text.submitError
      );

    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="reservation-page" lang={language}>
      <div className="reservation-language-toolbar">
        <LanguagePicker
          language={language}
          onChange={setLanguage}
          className="reservation-language-picker"
        />
      </div>
      <div className="reservation-header">
        <span>URBAN TABLE</span>
        <h1>{text.title}</h1>
        <p>{text.description}</p>
      </div>

      <div className="reservation-container">
        <form
          className="reservation-form"
          onSubmit={handleSubmit}
        >
          <h2>{text.details}</h2>

          <div className="reservation-field">
            <label htmlFor="reservation-name">
              {text.fullName}
            </label>

            <input
              id="reservation-name"
              type="text"
              name="name"
              placeholder={text.namePlaceholder}
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="reservation-field">
            <label htmlFor="reservation-phone">
              {text.phone}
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
                {text.date}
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
                {text.time}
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
                {text.guests}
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
                {text.eventType}
              </label>

              <select
                id="reservation-event"
                name="eventType"
                value={formData.eventType}
                onChange={handleChange}
                required
              >
                <option value="Regular Dining">
                  {text.regularDining}
                </option>

                <option value="Birthday Party">
                  {text.birthday}
                </option>

                <option value="Corporate Gathering">
                  {text.corporate}
                </option>

                <option value="Anniversary">
                  {text.anniversary}
                </option>

                <option value="Private Event">
                  {text.privateEvent}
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
              ? text.submitting
              : text.submit}
          </button>

          {message && (
            <div className="reservation-success">
              {message}
            </div>
          )}
        </form>

        <aside className="reservation-information">
          <h2>{text.planVisit}</h2>

          <p>{text.visitDescription}</p>

          <div className="reservation-info-item">
            <strong>{text.stepDate}</strong>
            <span>{text.stepDateDescription}</span>
          </div>

          <div className="reservation-info-item">
            <strong>{text.stepGuests}</strong>
            <span>{text.stepGuestsDescription}</span>
          </div>

          <div className="reservation-info-item">
            <strong>{text.stepConfirmation}</strong>
            <span>{text.stepConfirmationDescription}</span>
          </div>
        </aside>
      </div>

      <div className="reservation-navigation">
        <button onClick={() => setPage("menu")}>
          {text.backToMenu}
        </button>

        <button onClick={() => setPage("admin")}>
          {text.adminDashboard}
        </button>
      </div>
    </div>
  );
}

export default Reservation;
