import { useState } from "react";
import { useNavigate, Link } from "react-router";
import API from "../services/api";
import { useToast } from "../context/useToast";
import { SPORTS } from "../constants/sports";
import "../styles/Forms.css";

const CreateTournament = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    sport: "",
    location: "",
    startDate: "",
    endDate: "",
    maxTeams: "",
    description: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();

  const submit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.sport || !form.location) {
      const msg = "Tournament name, sport, and location are required";
      setError(msg);
      addToast({ type: "warning", message: msg });
      return;
    }

    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      const msg = "End date must be on or after start date";
      setError(msg);
      addToast({ type: "warning", message: msg });
      return;
    }

    try {
      setLoading(true);
      const payload = {
        name: form.name,
        sport: form.sport,
        location: form.location,
        description: form.description
      };
      if (form.startDate) payload.startDate = form.startDate;
      if (form.endDate) payload.endDate = form.endDate;
      if (form.maxTeams) payload.maxTeams = Number(form.maxTeams);

      await API.post("/tournaments", payload);
      setError("");
      addToast({ type: "success", message: "Tournament created successfully!" });
      setTimeout(() => navigate("/tournaments"), 800);
    } catch (err) {
      const msg = err.response?.data?.message || "Error creating tournament";
      setError(msg);
      addToast({ type: "error", message: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page-container">
      <div className="form-header">
        <h2><i className="fas fa-trophy" aria-hidden="true"></i> Create Tournament</h2>
        <Link to="/tournaments" className="btn btn-back">← Back</Link>
      </div>

      {error && (
        <div className="error" role="alert" aria-live="polite">
          <i className="fas fa-exclamation-circle" aria-hidden="true"></i> {error}
        </div>
      )}

      <form onSubmit={submit}>
        <div className="form-group">
          <label htmlFor="name"><i className="fas fa-heading" aria-hidden="true"></i> Tournament Name</label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="e.g., Summer Cricket Championship"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="sport"><i className="fas fa-dumbbell" aria-hidden="true"></i> Sport</label>
          <select
            id="sport"
            name="sport"
            value={form.sport}
            onChange={(e) => setForm({ ...form, sport: e.target.value })}
            required
          >
            <option value="" disabled>Select a sport...</option>
            {SPORTS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="location"><i className="fas fa-map-marker-alt" aria-hidden="true"></i> Location</label>
          <input
            id="location"
            name="location"
            type="text"
            placeholder="e.g., Delhi, Mumbai"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="startDate"><i className="fas fa-calendar-day" aria-hidden="true"></i> Start Date</label>
          <input
            id="startDate"
            name="startDate"
            type="date"
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label htmlFor="endDate"><i className="fas fa-calendar-check" aria-hidden="true"></i> End Date</label>
          <input
            id="endDate"
            name="endDate"
            type="date"
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label htmlFor="maxTeams"><i className="fas fa-users" aria-hidden="true"></i> Max Teams</label>
          <input
            id="maxTeams"
            name="maxTeams"
            type="number"
            min="2"
            placeholder="Optional team limit"
            value={form.maxTeams}
            onChange={(e) => setForm({ ...form, maxTeams: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label htmlFor="description"><i className="fas fa-pen-fancy" aria-hidden="true"></i> Description</label>
          <textarea
            id="description"
            name="description"
            placeholder="Optional tournament description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? (
              <><i className="fas fa-spinner fa-spin" aria-hidden="true"></i> Creating...</>
            ) : (
              <><i className="fas fa-check" aria-hidden="true"></i> Create Tournament</>
            )}
          </button>
          <Link to="/tournaments" className="btn btn-cancel">
            <i className="fas fa-times" aria-hidden="true"></i> Cancel
          </Link>
        </div>
      </form>
    </div>
  );
};

export default CreateTournament;
