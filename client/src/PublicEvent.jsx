
import { useEffect, useState } from "react";

function PublicEvent({ eventId }) {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  const [formData, setFormData] = useState({
    participantName: "",
    email: "",
    phone: ""
  });

  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/events/public/${eventId}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Event not found.");
        }

        setEvent(data.event || data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [API_URL, eventId]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(null);
    setSubmitting(true);

    try {
      const response = await fetch(
        `${API_URL}/api/registrations`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            eventId,
            ...formData
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      setSuccess(data.registration);
      setFormData({
        participantName: "",
        email: "",
        phone: ""
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div style={styles.message}>Loading event...</div>;
  }

  if (!event) {
    return <div style={styles.message}>{error || "Event not found."}</div>;
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h1 style={styles.title}>{event.eventName}</h1>

        <p style={styles.description}>{event.description}</p>

        <div style={styles.details}>
          <p><strong>Category:</strong> {event.category}</p>
          <p><strong>Date:</strong> {event.eventDate?.slice(0, 10)}</p>
          <p><strong>Time:</strong> {event.startTime} - {event.endTime}</p>
          <p><strong>Venue:</strong> {event.venue}</p>
          <p><strong>Location:</strong> {event.location}</p>
          <p><strong>Mode:</strong> {event.eventMode}</p>
          <p><strong>Organizer:</strong> {event.organizerName}</p>
        </div>

        <div style={styles.formCard}>
          <h2>Register for this Event</h2>

          {success ? (
            <div style={styles.success}>
              <h3>Registration Successful!</h3>
              <p>Your registration has been confirmed.</p>
              <p>
                <strong>Registration ID:</strong>{" "}
                {success.registrationId}
              </p>
              <p>
                <strong>Name:</strong> {success.participantName}
              </p>
              <p>
                <strong>Event:</strong> {success.eventName}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <label style={styles.label}>Full Name *</label>
              <input
                style={styles.input}
                type="text"
                name="participantName"
                value={formData.participantName}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
              />

              <label style={styles.label}>Email Address *</label>
              <input
                style={styles.input}
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
              />

              <label style={styles.label}>Phone Number</label>
              <input
                style={styles.input}
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
              />

              {error && <p style={styles.error}>{error}</p>}

              <button
                style={styles.button}
                type="submit"
                disabled={submitting}
              >
                {submitting ? "Registering..." : "Complete Registration"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f4f6fb",
    padding: "40px 16px",
    fontFamily: "Arial, sans-serif"
  },
  container: {
    maxWidth: "750px",
    margin: "0 auto"
  },
  title: {
    color: "#172554",
    fontSize: "32px"
  },
  description: {
    color: "#555",
    lineHeight: "1.6"
  },
  details: {
    background: "#fff",
    padding: "20px",
    borderRadius: "12px",
    marginTop: "24px",
    lineHeight: "1.8"
  },
  formCard: {
    background: "#fff",
    padding: "24px",
    borderRadius: "12px",
    marginTop: "24px",
    boxShadow: "0 4px 16px rgba(0,0,0,0.06)"
  },
  label: {
    display: "block",
    marginTop: "16px",
    marginBottom: "7px",
    fontWeight: "bold"
  },
  input: {
    width: "100%",
    padding: "12px",
    border: "1px solid #d1d5db",
    borderRadius: "7px",
    boxSizing: "border-box",
    fontSize: "15px"
  },
  button: {
    width: "100%",
    padding: "13px",
    marginTop: "22px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "7px",
    fontSize: "16px",
    cursor: "pointer"
  },
  success: {
    background: "#ecfdf5",
    color: "#065f46",
    padding: "16px",
    borderRadius: "8px",
    lineHeight: "1.7"
  },
  error: {
    color: "#dc2626",
    marginTop: "14px"
  },
  message: {
    padding: "40px",
    textAlign: "center",
    fontFamily: "Arial, sans-serif"
  }
};

export default PublicEvent;
