
import { useEffect, useState } from "react";

import {
  LayoutDashboard,
  CalendarDays,
  Users,
  ChartNoAxesCombined,
  Settings,
  Bell,
  Clock,
  MapPin,
  Plus,
  Pencil
} from "lucide-react";

function Dashboard({ onCreateEvent }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [updatingId, setUpdatingId] = useState("");
  const [editingEvent, setEditingEvent] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const fetchEvents = async () => {
    try {
      const token = localStorage.getItem("eventflow_token");

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/events/my-events`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load events.");
      }

      setEvents(data.events || []);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleStatusChange = async (eventId, newStatus) => {
    try {
      setUpdatingId(eventId);
      setActionMessage("");

      const token = localStorage.getItem("eventflow_token");

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/events/${eventId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status: newStatus })
        }
      );
      const handleEditSave = async (e) => {
  e.preventDefault();

  try {
    setSavingEdit(true);
    setActionMessage("");

    const token = localStorage.getItem("eventflow_token");

    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/api/events/${editingEvent._id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(editingEvent)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to update event.");
    }

    setEvents((previousEvents) =>
      previousEvents.map((event) =>
        event._id === editingEvent._id ? data.event : event
      )
    );

    setEditingEvent(null);
    setActionMessage("Event updated successfully!");
  } catch (err) {
    setActionMessage(err.message);
  } finally {
    setSavingEdit(false);
  }
};

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update event status.");
      }

      setEvents((previousEvents) =>
        previousEvents.map((event) =>
          event._id === eventId ? data.event : event
        )
      );

      setActionMessage(data.message);
    } catch (err) {
      setActionMessage(err.message);
    } finally {
      setUpdatingId("");
    }
  };

  const totalEvents = events.length;

  const totalRegistrations = events.reduce(
    (total, event) => total + (event.registrationCount || 0),
    0
  );

  const activeEvents = events.filter(
    (event) => event.status === "Published"
  ).length;

  const upcomingEvents = events.filter(
    (event) => new Date(event.eventDate) >= new Date()
  ).length;

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="dashboard-brand">
          <CalendarDays size={25} />
          <span>EventFlow</span>
        </div>

        <p className="sidebar-label">WORKSPACE</p>

        <div className="sidebar-item active">
          <LayoutDashboard size={19} />
          Dashboard
        </div>

        <div className="sidebar-item">
          <CalendarDays size={19} />
          Events
        </div>

        {/* Participants navigation */}
        <div
          className="sidebar-item"
          onClick={() => {
            window.location.href = "/participants";
          }}
          style={{ cursor: "pointer" }}
        >
          <Users size={19} />
          Participants
        </div>

        <div className="sidebar-item">
          <ChartNoAxesCombined size={19} />
          Analytics
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-item">
            <Settings size={19} />
            Settings
          </div>
          <p>EventFlow Workspace</p>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <span className="dashboard-overline">OVERVIEW</span>
            <h1>Dashboard</h1>
            <p>Here's what's happening with your events.</p>
          </div>

          <div className="header-actions">
            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
            </button>
            <div className="profile-avatar">D</div>
          </div>
        </header>

        <section className="welcome-banner">
          <div>
            <span>YOUR EVENT WORKSPACE</span>
            <h2>Let's create something memorable.</h2>
            <p>
              Manage your events, welcome participants, and
              bring your community together.
            </p>

            <button
              className="create-event-button"
              onClick={onCreateEvent}
            >
              <Plus size={18} />
              Create Event
            </button>
          </div>

          <div className="welcome-icon">
            <CalendarDays size={66} />
          </div>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon purple"><CalendarDays /></div>
            <p>Total Events</p>
            <h3>{loading ? "..." : totalEvents}</h3>
            <span>Events created by you</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue"><Users /></div>
            <p>Total Registrations</p>
            <h3>{loading ? "..." : totalRegistrations}</h3>
            <span>Across all events</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon green"><ChartNoAxesCombined /></div>
            <p>Active Events</p>
            <h3>{loading ? "..." : activeEvents}</h3>
            <span>Currently published</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange"><Clock /></div>
            <p>Upcoming Events</p>
            <h3>{loading ? "..." : upcomingEvents}</h3>
            <span>Coming soon</span>
          </div>
        </section>

        <section className="dashboard-content-grid">
          <div className="content-card events-card">
            <div className="card-heading">
              <div>
                <h3>Recent Events</h3>
                <p>Your latest event activity</p>
              </div>
              <span className="view-label">All events</span>
            </div>

            {actionMessage && (
              <p role="status">{actionMessage}</p>
            )}

            {loading ? (
              <div className="empty-state">
                <p>Loading your events...</p>
              </div>
            ) : error ? (
              <div className="empty-state">
                <h3>Unable to load events</h3>
                <p>{error}</p>
              </div>
            ) : events.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <CalendarDays size={30} />
                </div>
                <h3>No events yet</h3>
                <p>
                  Your events will appear here once you create
                  your first one.
                </p>
              </div>
            ) : (
              <div className="event-list">
                {events.slice(0, 5).map((event) => (
                  <div className="event-list-item" key={event._id}>
                    <div className="empty-icon">
                      <CalendarDays size={24} />
                    </div>

                    <div className="event-list-details">
                      <h3>{event.eventName}</h3>

                      <p>
                        <Clock size={14} />
                        {formatDate(event.eventDate)}
                      </p>

                      <p>
                        <MapPin size={14} />
                        {event.location}
                      </p>
                    </div>

                    <div className="event-status-actions">
                      <span className="event-status">
                        {event.status}
                      </span>
                      <button
  type="button"
  onClick={() => setEditingEvent({ ...event })}
>
  <Pencil size={14} />
  Edit
</button>

                      {event.status === "Published" && (
                        <a
                          href={`/event/${event._id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: "inline-block",
                            marginTop: "8px",
                            padding: "8px 12px",
                            background: "#eef2ff",
                            color: "#4f46e5",
                            borderRadius: "7px",
                            textDecoration: "none",
                            fontSize: "13px",
                            fontWeight: "600"
                          }}
                        >
                          View Public Page ↗
                        </a>
                      )}

                      {event.status === "Draft" && (
                        <button
                          type="button"
                          disabled={updatingId === event._id}
                          onClick={() =>
                            handleStatusChange(event._id, "Published")
                          }
                        >
                          {updatingId === event._id ? "Updating..." : "Publish"}
                        </button>
                      )}

                      {event.status === "Published" && (
                        <button
                          type="button"
                          disabled={updatingId === event._id}
                          onClick={() =>
                            handleStatusChange(event._id, "Closed")
                          }
                        >
                          {updatingId === event._id ? "Updating..." : "Close"}
                        </button>
                      )}

                      {event.status === "Closed" && (
                        <button
                          type="button"
                          disabled={updatingId === event._id}
                          onClick={() =>
                            handleStatusChange(event._id, "Published")
                          }
                        >
                          {updatingId === event._id ? "Updating..." : "Reopen"}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="content-card activity-card">
            <div className="card-heading">
              <div>
                <h3>Recent Activity</h3>
                <p>Latest registrations and updates</p>
              </div>
            </div>

            <div className="empty-activity">
              <Users size={27} />
              <p>No recent activity to show.</p>
            </div>
          </div>
        </section>

        <footer className="dashboard-footer">
          <span>© 2026 EventFlow</span>
          <span>Built for better experiences.</span>
        </footer>
      </main>
    </div>
  );
}

export default Dashboard;
