import { useParams, useNavigate } from "react-router";
import { useState, useEffect, useCallback } from "react";
import API from "../services/api";
import { useToast } from "../context/useToast";
import "../styles/Forms.css";

const CreateMatch = () => {
  const { tournamentId } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    teamA: "",
    teamB: "",
    matchDate: "",
    venue: ""
  });
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();

  const fetchTeams = useCallback(async () => {
    try {
      const res = await API.get(`/teams/tournament/${tournamentId}`);
      setTeams(res.data);
    } catch {
      addToast({ type: "error", message: "Failed to load teams" });
    }
  }, [tournamentId, addToast]);

  useEffect(() => {
    fetchTeams();
  }, [fetchTeams]);

  const submit = async (e) => {
    e.preventDefault();

    if (!form.teamA || !form.teamB || !form.matchDate || !form.venue) {
      addToast({ type: "error", message: "All fields are required" });
      return;
    }

    if (form.teamA === form.teamB) {
      addToast({ type: "error", message: "Team A and Team B must be different" });
      return;
    }

    try {
      setLoading(true);
      await API.post("/matches", {
        tournament: tournamentId,
        teamA: form.teamA,
        teamB: form.teamB,
        matchDate: form.matchDate,
        venue: form.venue
      });
      addToast({ type: "success", message: "Match scheduled successfully!" });
      setTimeout(() => {
        navigate(`/matches/tournament/${tournamentId}`);
      }, 800);
    } catch (err) {
      const msg = err.response?.data?.message || "Error scheduling match";
      addToast({ type: "error", message: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate(`/matches/tournament/${tournamentId}`);
  };

  return (
    <div className="form-page-container">
      <div className="form-header">
        <h2><i className="fas fa-calendar-plus" aria-hidden="true"></i> Schedule Match</h2>
        <button type="button" onClick={handleCancel} className="btn btn-back">
          <i className="fas fa-arrow-left" aria-hidden="true"></i> Back
        </button>
      </div>

      <form onSubmit={submit}>
        <div className="form-group">
          <label htmlFor="teamA">
            <i className="fas fa-shield-alt" aria-hidden="true"></i> Team A
          </label>
          <select
            id="teamA"
            name="teamA"
            value={form.teamA}
            onChange={(e) => setForm({ ...form, teamA: e.target.value })}
            required
          >
            <option value="" disabled>Select Team A</option>
            {teams.map((team) => (
              <option key={team._id} value={team._id}>{team.name}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="teamB">
            <i className="fas fa-shield-alt" aria-hidden="true"></i> Team B
          </label>
          <select
            id="teamB"
            name="teamB"
            value={form.teamB}
            onChange={(e) => setForm({ ...form, teamB: e.target.value })}
            required
          >
            <option value="" disabled>Select Team B</option>
            {teams.map((team) => (
              <option key={team._id} value={team._id}>{team.name}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="matchDate">
            <i className="fas fa-calendar-alt" aria-hidden="true"></i> Match Date &amp; Time
          </label>
          <input
            id="matchDate"
            name="matchDate"
            type="datetime-local"
            value={form.matchDate}
            onChange={(e) => setForm({ ...form, matchDate: e.target.value })}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="venue">
            <i className="fas fa-map-marker-alt" aria-hidden="true"></i> Venue
          </label>
          <input
            id="venue"
            name="venue"
            type="text"
            placeholder="Enter venue location"
            value={form.venue}
            onChange={(e) => setForm({ ...form, venue: e.target.value })}
            required
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <i className="fas fa-check-circle" aria-hidden="true"></i> {loading ? "Scheduling..." : "Schedule Match"}
          </button>
          <button type="button" className="btn btn-cancel" onClick={handleCancel}>
            <i className="fas fa-times-circle" aria-hidden="true"></i> Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateMatch;
