import { useState } from "react";
import "../styles/reservation.css";

function Reservation({ setPage }) {
  const [reservation, setReservation] =
    useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    setReservation(
      " Reservation Confirmed!"
    );
  };

  return (
    <div className="reservation-page">
      <h1>Table Reservation</h1>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Full Name"
          required
        />

        <input
          type="tel"
          placeholder="Phone Number"
          required
        />

        <input
          type="date"
          required
        />

        <input
          type="time"
          required
        />

        <input
          type="number"
          placeholder="Number of Guests"
          required
        />

        <select required>
          <option value="">
            Select Event Type
          </option>

          <option>
            Regular Dining
          </option>

          <option>
            Birthday Party
          </option>

          <option>
            Corporate Gathering
          </option>
        </select>

        <button type="submit">
          Reserve Table
        </button>
      </form>

      <p>{reservation}</p>

      <button onClick={() => setPage("menu")}>
        Back To Menu
      </button>
    </div>
  );
}

export default Reservation;