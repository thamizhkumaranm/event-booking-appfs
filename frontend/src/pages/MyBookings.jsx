import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    async function loadBookings() {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await fetch("http://localhost:3000/api/bookings/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Could not load bookings");
        }

        setBookings(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    loadBookings();
  }, [navigate]);

  if (loading) return <p>Loading bookings...</p>;
  if (error) return <p>{error}</p>;

  return (
    <main>
      <h1>My Bookings</h1>
      <Link to="/">Back to events</Link>

      {bookings.length === 0 ? (
        <p>You have no bookings yet.</p>
      ) : (
        <div className="event-list">
          {bookings.map((booking) => (
            <article className="event-card" key={booking.id}>
              <h2>{booking.title}</h2>
              <p>Location: {booking.location}</p>
              <p>Date: {new Date(booking.event_date).toLocaleString()}</p>
              <p>Tickets: {booking.ticket_count}</p>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default MyBookings;
