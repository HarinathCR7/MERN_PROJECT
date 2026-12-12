import { useParams, useNavigate, Link } from "react-router";
import { useState, useEffect } from "react";
import API from "../services/api";
import { useToast } from "../context/useToast";
import { SPORTS } from "../constants/sports";
import "../styles/Forms.css";

const CreateTeam = () => {
  const { tournamentId } = useParams();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [sport, setSport] = useState("");
  const [tournamentSport, setTournamentSport] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    API.get(`/tournaments/${tournamentId}`)
      .then((res) => {
        if (res.data?.sport) {
          setSport(res.data.sport);
          setTournamentSport(res.data.sport);
        }
      })
      .catch(() => {});
  }, [tournamentId]);

  const submit = async (e) => {
    e.preventDefault();

    if (!name || !sport) {
      const msg = "Team name and sport are required";
      setError(msg);
      addToast({ type: "warning", message: msg });
      return;
    }

    try {
      setLoading(true);
      await API.post("/teams", {
        name,
        sport,
        tournament: tournamentId
      });
      setError("");
      addToast({ type: "success", message: "Team created successfully!" });
      setTimeout(() => navigate(`/teams/tournament/${tournamentId}`), 800);
    } catch (err) {
      const msg = err.response?.data?.message || "Error creating team";
      setError(msg);
      addToast({ type: "error", message: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page-container">
      <div className="form-header">
        <h2><i className="fas fa-shield" aria-hidden="true"></i> Create Team</h2>
        <Link to={`/teams/tournament/${tournamentId}`} className="btn btn-back">← Back</Link>
      </div>

      {error && (
        <div className="error" role="alert" aria-live="polite">
          <i className="fas fa-exclamation-circle" aria-hidden="true"></i> {error}
        </div>
      )}

      <form onSubmit={submit}>
        <div className="form-group">
          <label htmlFor="name"><i className="fas fa-heading" aria-hidden="true"></i> Team Name</label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="e.g., Thunder Warriors"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="sport"><i className="fas fa-dumbbell" aria-hidden="true"></i> Sport</label>
          <select
            id="sport"
            name="sport"
            value={sport}
            onChange={(e) => setSport(e.target.value)}
            disabled={Boolean(tournamentSport)}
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
              <><i className="fas fa-spinner fa-spin" aria-hidden="true"></i> Creating...</>
            ) : (
              <><i className="fas fa-check" aria-hidden="true"></i> Create Team</>
            )}
          </button>
          <Link to={`/teams/tournament/${tournamentId}`} className="btn btn-cancel">
            <i className="fas fa-times" aria-hidden="true"></i> Cancel
          </Link>
        </div>
      </form>
    </div>
  );
};

export default CreateTeam;
