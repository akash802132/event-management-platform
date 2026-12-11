
import { useState } from "react";

import {
  CalendarDays,
  Mail,
  Lock,
  Building2,
  Eye,
  EyeOff,
  LogOut,
  ArrowLeft,
  Plus,
  MapPin
} from "lucide-react";

import "./App.css";
import Dashboard from "./Dashboard";
import PublicEvent from "./PublicEvent";
import Participants from "./Participants";

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("eventflow_token")
  );

  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [showCreateEvent, setShowCreateEvent] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [formData, setFormData] = useState({
    organizationName: "",
    email: "",
    password: ""
  });

  const [eventData, setEventData] = useState({
    eventName: "",
    description: "",
    category: "Technology",
    eventDate: "",
    startTime: "",
    endTime: "",
    venue: "",
    location: "",
    eventMode: "Offline",
    organizerName: "",
    organizerEmail: "",
    ticketCapacity: 100
  });

  const [eventLoading, setEventLoading] = useState(false);
  const [eventMessage, setEventMessage] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const endpoint = isLogin ? "login" : "register";

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/auth/${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(formData)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
      }

      if (isLogin) {
        localStorage.setItem("eventflow_token", data.token);
        setToken(data.token);
      } else {
        setMessage(
          "Organization registered successfully! Please sign in."
        );

        setIsLogin(true);

        setFormData({
          organizationName: "",
          email: formData.email,
          password: ""
        });
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("eventflow_token");

    setToken(null);
    setShowCreateEvent(false);
    setMessage("");

    setFormData({
      organizationName: "",
      email: "",
      password: ""
    });

    window.history.pushState({}, "", "/");
  };

  const handleEventChange = (e) => {
    setEventData({
      ...eventData,
      [e.target.name]: e.target.value
    });
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();

    setEventLoading(true);
    setEventMessage("");

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/events`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            ...eventData,
            ticketCapacity: Number(eventData.ticketCapacity)
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to create event.");
      }

      setEventMessage("Event created successfully!");

      setEventData({
        eventName: "",
        description: "",
        category: "Technology",
        eventDate: "",
        startTime: "",
        endTime: "",
        venue: "",
        location: "",
        eventMode: "Offline",
        organizerName: "",
        organizerEmail: "",
        ticketCapacity: 100
      });

      setTimeout(() => {
        setShowCreateEvent(false);
        setRefreshKey((previous) => previous + 1);
        setEventMessage("");
      }, 1000);
    } catch (error) {
      setEventMessage(error.message);
    } finally {
      setEventLoading(false);
    }
  };

  // Public event page
  const publicEventMatch = window.location.pathname.match(
    /^\/event\/([a-f\d]{24})$/i
  );

  if (publicEventMatch) {
    return <PublicEvent eventId={publicEventMatch[1]} />;
  }

  // Participants page
  if (token && window.location.pathname === "/participants") {
    return (
      <>
        <Participants />
        <button
          className="logout-button"
          onClick={handleLogout}
        >
          <LogOut size={17} />
          Logout
        </button>
      </>
    );
  }

  // Dashboard page
  if (token && !showCreateEvent) {
    return (
      <>
        <Dashboard
          key={refreshKey}
          onCreateEvent={() => setShowCreateEvent(true)}
        />

        <button
          className="logout-button"
          onClick={handleLogout}
        >
          <LogOut size={17} />
          Logout
        </button>
      </>
    );
  }

  // Create event page
  if (token && showCreateEvent) {
    return (
      <main className="create-event-page">
        <div className="create-event-header">
          <button
            type="button"
            className="back-button"
            onClick={() => {
              setShowCreateEvent(false);
              setEventMessage("");
            }}
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>

          <button
            className="logout-button"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>

        <div className="create-event-container">
          <div className="create-event-title">
            <span className="form-eyebrow">EVENT MANAGEMENT</span>
            <h1>Create a New Event</h1>
            <p>
              Fill in the details below to create your next memorable event.
            </p>
          </div>

          <form
            className="event-form"
            onSubmit={handleCreateEvent}
          >
            <h2>
              <CalendarDays size={21} />
              Basic Information
            </h2>

            <div className="event-form-group">
              <label>Event Name *</label>
              <input
                type="text"
                name="eventName"
                placeholder="e.g. Tech Innovation Summit"
                value={eventData.eventName}
                onChange={handleEventChange}
                required
              />
            </div>

            <div className="event-form-group">
              <label>Description *</label>
              <textarea
                name="description"
                placeholder="Tell people what your event is about..."
                value={eventData.description}
                onChange={handleEventChange}
                rows="4"
                required
              />
            </div>

            <div className="event-form-row">
              <div className="event-form-group">
                <label>Category *</label>
                <select
                  name="category"
                  value={eventData.category}
                  onChange={handleEventChange}
                  required
                >
                  <option>Technology</option>
                  <option>Business</option>
                  <option>Education</option>
                  <option>Music</option>
                  <option>Sports</option>
                  <option>Workshop</option>
                  <option>Networking</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="event-form-group">
                <label>Event Mode *</label>
                <select
                  name="eventMode"
                  value={eventData.eventMode}
                  onChange={handleEventChange}
                  required
                >
                  <option value="Offline">Offline</option>
                  <option value="Online">Online</option>
                </select>
              </div>
            </div>

            <h2>
              <CalendarDays size={21} />
              Date and Time
            </h2>

            <div className="event-form-row">
              <div className="event-form-group">
                <label>Event Date *</label>
                <input
                  type="date"
                  name="eventDate"
                  value={eventData.eventDate}
                  onChange={handleEventChange}
                  min={new Date().toISOString().split("T")[0]}
                  required
                />
              </div>

              <div className="event-form-group">
                <label>Ticket Capacity *</label>
                <input
                  type="number"
                  name="ticketCapacity"
                  min="1"
                  value={eventData.ticketCapacity}
                  onChange={handleEventChange}
                  required
                />
              </div>
            </div>

            <div className="event-form-row">
              <div className="event-form-group">
                <label>Start Time *</label>
                <input
                  type="time"
                  name="startTime"
                  value={eventData.startTime}
                  onChange={handleEventChange}
                  required
                />
              </div>

              <div className="event-form-group">
                <label>End Time *</label>
                <input
                  type="time"
                  name="endTime"
                  value={eventData.endTime}
                  onChange={handleEventChange}
                  required
                />
              </div>
            </div>

            <h2>
              <MapPin size={21} />
              Venue Information
            </h2>

            <div className="event-form-group">
              <label>Venue Name *</label>
              <input
                type="text"
                name="venue"
                placeholder="e.g. Convention Centre"
                value={eventData.venue}
                onChange={handleEventChange}
                required
              />
            </div>

            <div className="event-form-group">
              <label>Location *</label>
              <input
                type="text"
                name="location"
                placeholder="City or online meeting location"
                value={eventData.location}
                onChange={handleEventChange}
                required
              />
            </div>

            <h2>
              <Building2 size={21} />
              Organizer Information
            </h2>

            <div className="event-form-row">
              <div className="event-form-group">
                <label>Organizer Name *</label>
                <input
                  type="text"
                  name="organizerName"
                  placeholder="Your name"
                  value={eventData.organizerName}
                  onChange={handleEventChange}
                  required
                />
              </div>

              <div className="event-form-group">
                <label>Organizer Email *</label>
                <input
                  type="email"
                  name="organizerEmail"
                  placeholder="organizer@example.com"
                  value={eventData.organizerEmail}
                  onChange={handleEventChange}
                  required
                />
              </div>
            </div>

            {eventMessage && (
              <div className="status-message" role="status">
                {eventMessage}
              </div>
            )}

            <div className="event-form-actions">
              <button
                type="button"
                className="back-button"
                onClick={() => setShowCreateEvent(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="submit-button"
                disabled={eventLoading}
              >
                <Plus size={18} />
                {eventLoading ? "Creating Event..." : "Create Event"}
              </button>
            </div>
          </form>
        </div>
      </main>
    );
  }

  // Login and registration page
  return (
    <main className="auth-page">
      <section className="auth-visual">
        <nav className="brand">
          <span className="brand-icon">
            <CalendarDays size={23} />
          </span>
          <span>EventFlow</span>
        </nav>

        <div className="visual-content">
          <span className="eyebrow">
            EVENT MANAGEMENT, REIMAGINED
          </span>

          <h1>
            Bring people together. Create moments that matter.
          </h1>

          <p>
            One powerful platform to create events, manage registrations,
            and deliver experiences people remember.
          </p>

          <div className="visual-stats">
            <div>
              <strong>01</strong>
              <span>Create events</span>
            </div>

            <div>
              <strong>02</strong>
              <span>Manage guests</span>
            </div>

            <div>
              <strong>03</strong>
              <span>Make memories</span>
            </div>
          </div>
        </div>

        <p className="visual-footer">
          Your events. Your people. One platform.
        </p>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="mobile-brand">
            <CalendarDays size={25} />
            <span>EventFlow</span>
          </div>

          <span className="form-eyebrow">
            {isLogin ? "WELCOME BACK" : "GET STARTED"}
          </span>

          <h2>
            {isLogin
              ? "Sign in to your account"
              : "Create your organization"}
          </h2>

          <p className="form-description">
            {isLogin
              ? "Enter your details to access your event workspace."
              : "Set up your organization and start creating events."}
          </p>

          <div className="auth-tabs">
            <button
              className={isLogin ? "active" : ""}
              onClick={() => {
                setIsLogin(true);
                setMessage("");
              }}
              type="button"
            >
              Sign in
            </button>

            <button
              className={!isLogin ? "active" : ""}
              onClick={() => {
                setIsLogin(false);
                setMessage("");
              }}
              type="button"
            >
              Create account
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="form-group">
                <label>Organization name</label>

                <div className="input-wrap">
                  <Building2 size={18} />

                  <input
                    type="text"
                    name="organizationName"
                    placeholder="Your organization name"
                    value={formData.organizationName}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            )}

            <div className="form-group">
              <label>Email address</label>

              <div className="input-wrap">
                <Mail size={18} />

                <input
                  type="email"
                  name="email"
                  placeholder="name@company.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>

              <div className="input-wrap">
                <Lock size={18} />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  minLength={6}
                  required
                />

                <button
                  className="password-toggle"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />}
                </button>
              </div>
            </div>

            {message && (
              <div className="status-message" role="status">
                {message}
              </div>
            )}

            <button
              className="submit-button"
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : isLogin
                  ? "Sign in to workspace"
                  : "Create organization"}
            </button>
          </form>

          <p className="security-note">
            Secure access to your organization workspace.
          </p>
        </div>
      </section>
    </main>
  );
}

export default App;
