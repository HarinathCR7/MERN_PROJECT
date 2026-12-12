import { useParams, useNavigate, Link } from "react-router";
import { useState, useEffect } from "react";
import API from "../services/api";
import { useToast } from "../context/useToast";
import { SPORTS } from "../constants/sports";
import "../styles/Forms.css";

const AddPlayer = () => {
  const { teamId } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    age: "",
    role: "",
    sport: ""
  });
  const [teamSport, setTeamSport] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    API.get(`/teams/${teamId}`)
      .then((res) => {
        if (res.data?.sport) {
          setTeamSport(res.data.sport);
          setForm((prev) => ({ ...prev, sport: res.data.sport }));
        }
      })
      .catch(() => {});
  }, [teamId]);

  const submit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.age || !form.role || !form.sport) {
      const msg = "All fields are required";
      setError(msg);
      addToast({ type: "warning", message: msg });
      return;
    }

    if (Number(form.age) <= 0) {
      const msg = "Age must be a positive number";
      setError(msg);
      addToast({ type: "warning", message: msg });
      return;
    }

    try {
      setLoading(true);
      await API.post("/players", {
        ...form,
        team: teamId,
        age: parseInt(form.age, 10)
      });
      setError("");
      addToast({ type: "success", message: "Player added successfully!" });
      setTimeout(() => navigate(`/teams/${teamId}/players`), 800);
    } catch (err) {
      const msg = err.response?.data?.message || "Error adding player";
      setError(msg);
      addToast({ type: "error", message: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page-container">
      <div className="form-header">
        <h2><i className="fas fa-user-plus" aria-hidden="true"></i> Add Player</h2>
        <Link to={`/teams/${teamId}/players`} className="btn btn-back">← Back</Link>
      </div>

      {error && (
        <div className="error" role="alert" aria-live="polite">
          <i className="fas fa-exclamation-circle" aria-hidden="true"></i> {error}
        </div>
      )}

      <form onSubmit={submit}>
        <div className="form-group">
          <label htmlFor="name"><i className="fas fa-user" aria-hidden="true"></i> Name</label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="Enter player's full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="age"><i className="fas fa-birthday-cake" aria-hidden="true"></i> Age</label>
          <input
            id="age"
            name="age"
            type="number"
            min="1"
            placeholder="Enter player's age"
            value={form.age}
            onChange={(e) => setForm({ ...form, age: e.target.value })}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="role"><i className="fas fa-briefcase" aria-hidden="true"></i> Role</label>
          <input
            id="role"
            name="role"
            type="text"
            placeholder="e.g., Batsman, Bowler, Goalkeeper"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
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
            disabled={Boolean(teamSport)}
            required
          >
            <option value="" disabled>Select a sport...</option>
            {SPORTS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? (
              <><i className="fas fa-spinner fa-spin" aria-hidden="true"></i> Adding...</>
            ) : (
              <><i className="fas fa-check" aria-hidden="true"></i> Add Player</>
            )}
          </button>
          <Link to={`/teams/${teamId}/players`} className="btn btn-cancel">
            <i className="fas fa-times" aria-hidden="true"></i> Cancel
          </Link>
        </div>
      </form>
    </div>
  );
};

export default AddPlayer;
