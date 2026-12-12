import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router";
import API from "../services/api";
import { useToast } from "../context/useToast";
import { getAuthState } from "../utils/auth";

const MatchList = () => {
  const { tournamentId } = useParams();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [resultForm, setResultForm] = useState({ scoreA: "", scoreB: "", winner: "", status: "completed" });
  const { isAdmin } = getAuthState();
  const { addToast } = useToast();

  const fetchMatches = useCallback(async () => {
    try {
      setLoading(true);
      const res = await API.get(`/matches/tournament/${tournamentId}`);
      setMatches(res.data);
      setError("");
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to load matches";
      setError(msg);
      addToast({ type: "error", message: msg });
    } finally {
      setLoading(false);
    }
  }, [tournamentId, addToast]);

  useEffect(() => {
    fetchMatches();
  }, [fetchMatches]);

  const startEdit = (match) => {
    setEditingId(match._id);
    setResultForm({
      scoreA: match.scoreA || "",
      scoreB: match.scoreB || "",
      winner: match.winner?._id || "",
      status: match.status || "completed"
    });
  };

  const handleSaveResult = async (e, matchId) => {
    e.preventDefault();
    try {
      const res = await API.patch(`/matches/${matchId}`, resultForm);
      setMatches((prev) => prev.map((m) => (m._id === matchId ? res.data.match : m)));
      setEditingId(null);
      addToast({ type: "success", message: "Match updated" });
    } catch (err) {
      addToast({ type: "error", message: err.response?.data?.message || "Failed to update match" });
    }
  };

  const handleDelete = async (matchId) => {
    if (!window.confirm("Delete this scheduled match?")) return;
    try {
      await API.delete(`/matches/${matchId}`);
      setMatches((prev) => prev.filter((m) => m._id !== matchId));
      addToast({ type: "success", message: "Match deleted" });
    } catch (err) {
      addToast({ type: "error", message: err.response?.data?.message || "Failed to delete match" });
    }
  };

  return (
    <div className="matches-container">
      <div className="page-header">
        <div>
          <Link to="/tournaments" className="btn btn-back">← Back to Tournaments</Link>
          <h2><i className="fas fa-calendar-alt" aria-hidden="true"></i> Match Schedule</h2>
        </div>
        {isAdmin && (
          <Link to={`/create-match/${tournamentId}`} className="btn btn-primary">
            <i className="fas fa-plus" aria-hidden="true"></i> Schedule Match
          </Link>
        )}
      </div>

      {loading && (
        <div className="loading-state">
          <i className="fas fa-spinner fa-spin" aria-hidden="true"></i>
          <p>Loading matches...</p>
        </div>
      )}

      {error && (
        <div className="error" role="alert">
          <i className="fas fa-exclamation-circle" aria-hidden="true"></i> {error}
        </div>
      )}

      {!loading && matches.length === 0 ? (
        <div className="empty-state">
          <i className="fas fa-inbox" aria-hidden="true"></i>
          <p>No matches scheduled for this tournament</p>
          {isAdmin && (
            <Link to={`/create-match/${tournamentId}`} className="btn btn-primary">
              Schedule the first match
            </Link>
          )}
        </div>
      ) : (
        <div className="matches-grid">
          {matches.map((match) => (
            <div key={match._id} className="match-card">
              <div className="card-header">
                <h4><i className="fas fa-flag-checkered" aria-hidden="true"></i> Match</h4>
                <span
                  className={`badge ${match.status === "completed" ? "badge-success" : "badge-warning"}`}
                  style={{ textTransform: "capitalize" }}
                >
                  {match.status || "scheduled"}
                </span>
              </div>

              <div className="card-body">
                <p><i className="fas fa-users" aria-hidden="true"></i> <strong>{match.teamA?.name} vs {match.teamB?.name}</strong></p>
                <p><i className="fas fa-clock" aria-hidden="true"></i> {new Date(match.matchDate).toLocaleString()}</p>
                <p><i className="fas fa-map-marker-alt" aria-hidden="true"></i> {match.venue}</p>
                {(match.scoreA || match.scoreB) && (
                  <p><i className="fas fa-chart-bar" aria-hidden="true"></i> Score: <strong>{match.scoreA || "-"} : {match.scoreB || "-"}</strong></p>
                )}
                {match.winner?.name && (
                  <p><i className="fas fa-trophy" aria-hidden="true"></i> Winner: <strong>{match.winner.name}</strong></p>
                )}

                {editingId === match._id && (
                  <form onSubmit={(e) => handleSaveResult(e, match._id)} style={{ marginTop: "0.75rem", padding: "0.75rem", boxShadow: "none" }}>
                    <input
                      type="text"
                      placeholder={`${match.teamA?.name || "Team A"} score`}
                      value={resultForm.scoreA}
                      onChange={(e) => setResultForm({ ...resultForm, scoreA: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder={`${match.teamB?.name || "Team B"} score`}
                      value={resultForm.scoreB}
                      onChange={(e) => setResultForm({ ...resultForm, scoreB: e.target.value })}
                    />
                    <select
                      value={resultForm.winner}
                      onChange={(e) => setResultForm({ ...resultForm, winner: e.target.value })}
                    >
                      <option value="">No winner / Draw</option>
                      {match.teamA?._id && <option value={match.teamA._id}>{match.teamA.name}</option>}
                      {match.teamB?._id && <option value={match.teamB._id}>{match.teamB.name}</option>}
                    </select>
                    <select
                      value={resultForm.status}
                      onChange={(e) => setResultForm({ ...resultForm, status: e.target.value })}
                    >
                      <option value="scheduled">Scheduled</option>
                      <option value="completed">Completed</option>
                    </select>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <button type="submit" className="btn btn-primary">Save</button>
                      <button type="button" onClick={() => setEditingId(null)} className="btn btn-back">Cancel</button>
                    </div>
                  </form>
                )}
              </div>

              {isAdmin && editingId !== match._id && (
                <div className="card-footer">
                  <button type="button" onClick={() => startEdit(match)} className="btn btn-primary">
                    <i className="fas fa-edit" aria-hidden="true"></i> Update Result
                  </button>
                  <button type="button" onClick={() => handleDelete(match._id)} className="btn btn-danger" title="Delete match">
                    <i className="fas fa-trash" aria-hidden="true"></i>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MatchList;
