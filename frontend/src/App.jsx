import { useState } from "react";
import "./App.css";

const DEPARTMENTS = [
  "Computer Science",
  "Information Technology",
  "Electronics & Communication",
  "Electrical Engineering",
  "Mechanical Engineering",

  "Civil Engineering",
  "Chemical Engineering",
  "Biotechnology",
  "Mathematics",
  "Physics",
  "Other",
];

function App() {
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [participants, setParticipants] = useState(null);
  const [showParticipants, setShowParticipants] = useState(false);
  const [loadingParticipants, setLoadingParticipants] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !department) return;

    setLoading(true);
    setToast(null);

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), department }),
      });

      const data = await res.json();

      if (res.ok) {
        setToast({ type: "success", message: data.message });
        setName("");
        setDepartment("");
        if (showParticipants) fetchParticipants();
      } else {
        setToast({
          type: "error",
          message: data.error || "Registration failed.",
        });
      }
    } catch {
      setToast({ type: "error", message: "Could not connect to the server." });
    } finally {
      setLoading(false);
    }
  };

  const fetchParticipants = async () => {
    setLoadingParticipants(true);
    try {
      const res = await fetch("/api/participants");
      const data = await res.json();
      setParticipants(data);
    } catch {
      setParticipants([]);
      setToast({ type: "error", message: "Failed to load participants." });
    } finally {
      setLoadingParticipants(false);
    }
  };

  const toggleParticipants = () => {
    if (!showParticipants) fetchParticipants();
    setShowParticipants(!showParticipants);
  };

  return (
    <div className="app">
      <header className="header">
        <h1>DevOps & Web Dev Workshop</h1>
        <p>Register for the upcoming hands-on workshop</p>
      </header>

      {toast && (
        <div className={`toast toast--${toast.type}`}>{toast.message}</div>
      )}

      <div className="card">
        <h2>Registration Form</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="studentName">
              Student Name
            </label>
            <input
              id="studentName"
              className="form-input"
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="department">
              Department
            </label>
            <select
              id="department"
              className="form-select"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              required
            >
              <option value="" disabled>
                Select your department
              </option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="btn btn--primary"
            disabled={loading || !name.trim() || !department}
          >
            {loading ? "Registering..." : "Register"}
          </button>
        </form>
      </div>

      <button className="btn btn--outline" onClick={toggleParticipants}>
        {showParticipants ? "Hide Participants" : "View All Participants"}
      </button>

      {showParticipants && (
        <div className="card" style={{ marginTop: "1.25rem" }}>
          <h2>Registered Participants</h2>

          {loadingParticipants ? (
            <div className="empty-state">
              <span className="spinner" />
            </div>
          ) : participants && participants.length > 0 ? (
            <>
              <p className="participants-count">
                Total: {participants.length} participant
                {participants.length !== 1 && "s"}
              </p>
              <table className="participants-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Department</th>
                  </tr>
                </thead>
                <tbody>
                  {participants.map((p, i) => (
                    <tr key={i}>
                      <td>{i + 1}</td>
                      <td>{p.name}</td>
                      <td>{p.department}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          ) : (
            <div className="empty-state">No participants registered yet.</div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
