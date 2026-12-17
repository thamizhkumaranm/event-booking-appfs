import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

const EventDetails = () => {
  const { id } = useParams();
    const [event, setEvent] = useState(null);
  const [ticketCount, setTicketCount] = useState(1);
  const navigate = useNavigate();
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    // Simulate fetching event details
    const fetchEvent = async () => {
      // Replace this with your actual API call
      const response = await fetch(`http://localhost:3000/api/events/${id}`);
      const data = await response.json();
      setEvent(data);
    };

    fetchEvent();
  }, [id]);

  if (!event) {
    return <div>Loading...</div>;
  }

  async function handleBooking(submitEvent) {
    submitEvent.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    setBookingMessage("");
    setBookingError("");
    setBookingLoading(true);

    try {
      const response = await fetch("http://localhost:3000/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          eventId: Number(id),
          ticketCount,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Booking failed");
      }

      setBookingMessage("Booking confirmed!");
    } catch (error) {
      setBookingError(error.message);
    } finally {
      setBookingLoading(false);
    }
  }

  return (
    <div>
      <h1>{event.title}</h1>
      <p>{event.description}</p>
      <p>Date: {new Date(event.event_date).toLocaleString()}</p>
      <p>Location: {event.location}</p>
      <Link to="/">Back to Events</Link>

      <form onSubmit={handleBooking}>
        <label htmlFor="ticketCount">Number of tickets</label>

        <input
          id="ticketCount"
          type="number"
          min="1"
          max={event.capacity}
          value={ticketCount}
          onChange={(event) => setTicketCount(Number(event.target.value))}
        />

        <p>Tickets selected: {ticketCount}</p>
        {bookingMessage && <p>{bookingMessage}</p>}
        {bookingError && <p>{bookingError}</p>}
        <button type="submit" disabled={bookingLoading}>
          {bookingLoading ? "Booking..." : "Book Tickets"}
        </button>
      </form>
    </div>
  );
};

export default EventDetails;