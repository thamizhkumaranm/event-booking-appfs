import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const EventList = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch("http://localhost:3000/api/events");
        if (!response.ok) {
          throw new Error("Failed to fetch events");
        }
        const data = await response.json();
        setEvents(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  if (loading) return <p>Loading events...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div>
      <h1>Event List</h1>
      <div className="event-list">
        {events.map((event) => (
          <article className="event-card" key={event.id}>
            <h3>{event.title}</h3>
            <p>{event.description}</p>
            <p>
              <strong>Location:</strong> {event.location}
            </p>
            <p>
              <strong>Date:</strong>{" "}
              {new Date(event.event_date).toLocaleString()}
            </p>
            <p>
              <strong>Capacity:</strong> {event.capacity}
            </p>
            <Link to={`/events/${event.id}`}>View Details</Link>
          </article>
        ))}
      </div>
    </div>
  );
};

export default EventList;