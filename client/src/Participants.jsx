
import { useEffect, useState } from "react";
import { Users, Search, RefreshCw, Download } from "lucide-react";

function Participants() {
  const [participants, setParticipants] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchParticipants = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("eventflow_token");

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/participants`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load participants.");
      }

      setParticipants(data.participants || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParticipants();
  }, []);

  const filteredParticipants = participants.filter((participant) => {
    const name = participant.participantName || "";
    const email = participant.email || "";
    const eventName = participant.event?.eventName || "";

    const searchText = search.toLowerCase();

    return (
      name.toLowerCase().includes(searchText) ||
      email.toLowerCase().includes(searchText) ||
      eventName.toLowerCase().includes(searchText)
    );
  });
  const handleExportCSV = () => {
  if (filteredParticipants.length === 0) {
    alert("No participants available to export.");
    return;
  }

  const headers = [
    "Participant",
    "Email",
    "Event",
    "Registration ID",
    "Status"
  ];

  const rows = filteredParticipants.map((participant) => [
    participant.participantName,
    participant.email,
    participant.event?.eventName || "Unknown Event",
    participant.registrationId,
    participant.registrationStatus
  ]);

  const csvContent = [headers, ...rows]
    .map((row) =>
      row.map((value) =>
        `"${String(value ?? "").replace(/"/g, '""')}"`
      ).join(",")
    )
    .join("\n");

  const blob = new Blob([csvContent], {
    type: "text/csv;charset=utf-8;"
  });

  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);

  link.href = url;
  link.download = "participants.csv";
  link.click();

  URL.revokeObjectURL(url);
};

  return (
    <div style={styles.page}>
      <div style={styles.header}>
  <div>
    <h1><Users size={28} /> Participants</h1>
    <p>Manage people registered for your events.</p>
  </div>

  <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
  <button
    onClick={() => {
      window.location.href = "/";
    }}
    style={styles.backButton}
  >
    ← Back to Dashboard
  </button>

  <button style={styles.refreshButton} onClick={fetchParticipants}>
    <RefreshCw size={16} /> Refresh
  </button>

  <button
    style={styles.exportButton}
    onClick={handleExportCSV}
  >
    <Download size={16} /> Export CSV
  </button>
</div>
</div>

      <div style={styles.stats}>
        <h2>{participants.length}</h2>
        <p>Total Registrations</p>
      </div>

      <div style={styles.searchBox}>
        <Search size={18} />
        <input
          type="text"
          placeholder="Search by name, email or event..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.searchInput}
        />
      </div>

      {loading ? (
        <p>Loading participants...</p>
      ) : error ? (
        <p style={styles.error}>{error}</p>
      ) : filteredParticipants.length === 0 ? (
        <div style={styles.empty}>
          <Users size={35} />
          <h3>No participants found</h3>
          <p>Registered participants will appear here.</p>
        </div>
      ) : (
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Participant</th>
                <th style={styles.th}>Email</th>
                <th style={styles.th}>Event</th>
                <th style={styles.th}>Registration ID</th>
                <th style={styles.th}>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredParticipants.map((participant) => (
                <tr key={participant._id}>
                  <td style={styles.td}>
                    {participant.participantName}
                  </td>
                  <td style={styles.td}>{participant.email}</td>
                  <td style={styles.td}>
                    {participant.event?.eventName || "Unknown Event"}
                  </td>
                  <td style={styles.td}>
                    {participant.registrationId}
                  </td>
                  <td style={styles.td}>
                    <span style={styles.status}>
                      {participant.registrationStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    padding: "30px",
    fontFamily: "Arial, sans-serif",
    color: "#172554",
    minHeight: "100vh",
    background: "#f8fafc"
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px"
  },
  stats: {
    background: "#fff",
    padding: "20px",
    borderRadius: "12px",
    margin: "25px 0",
    maxWidth: "220px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)"
  },
  searchBox: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    background: "#fff",
    padding: "12px",
    borderRadius: "8px",
    marginBottom: "20px",
    border: "1px solid #e2e8f0"
  },
  searchInput: {
    border: "none",
    outline: "none",
    width: "100%",
    fontSize: "15px"
  },
  refreshButton: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 15px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer"
  },
  tableWrapper: {
    overflowX: "auto",
    background: "#fff",
    borderRadius: "10px"
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left"
  },
  th: {
    padding: "15px",
    background: "#eff6ff",
    whiteSpace: "nowrap"
  },
  td: {
    padding: "15px",
    borderTop: "1px solid #e2e8f0",
    whiteSpace: "nowrap"
  },
  status: {
    background: "#dcfce7",
    color: "#166534",
    padding: "5px 10px",
    borderRadius: "20px",
    fontSize: "12px"
  },
  empty: {
    textAlign: "center",
    background: "#fff",
    padding: "50px 20px",
   borderRadius: "12px"
  },
  error: {
    color: "#dc2626"
  },
  backButton: {
    padding: "10px 15px",
    background: "#ffffff",
    color: "#2563eb",
    border: "1px solid #2563eb",
    borderRadius: "7px",
    cursor: "pointer"
  },
  backButton: {
  padding: "10px 15px",
  background: "#ffffff",
  color: "#2563eb",
  border: "1px solid #2563eb",
  borderRadius: "7px",
  cursor: "pointer"
},

exportButton: {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  padding: "10px 15px",
  background: "#16a34a",
  color: "#ffffff",
  border: "none",
  borderRadius: "7px",
  cursor: "pointer"
}
};

export default Participants;
 