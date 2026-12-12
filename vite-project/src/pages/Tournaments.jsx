import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router";
import API from "../services/api";
import { useToast } from "../context/useToast";
import { getAuthState } from "../utils/auth";
import { SPORTS } from "../constants/sports";

const Tournaments = () => {
  const [tournaments, setTournaments] = useState([]);
  const [sportFilter, setSportFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { isAdmin } = getAuthState();
  const { addToast } = useToast();

  const fetchTournaments = useCallback(async () => {
    try {
      setLoading(true);
      const endpoint = sportFilter ? `/tournaments/sport/${sportFilter}` : "/tournaments";
      const res = await API.get(endpoint);
      setTournaments(res.data);
      setError("");
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to load tournaments";
      setError(msg);
      addToast({ type: "error", message: msg });
    } finally {
      setLoading(false);
    }
  }, [sportFilter, addToast]);

  useEffect(() => {
    fetchTournaments();
  }, [fetchTournaments]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete tournament "${name}"?`)) return;
    try {
      await API.delete(`/tournaments/${id}`);
      setTournaments((prev) => prev.filter((t) => t._id !== id));
      addToast({ type: "success", message: "Tournament deleted" });
    } catch (err) {
      addToast({ type: "error", message: err.response?.data?.message || "Failed to delete tournament" });
    }
  };

  return (
    <div className="tournaments-container">
      <div className="page-header">
        <h2><i className="fas fa-trophy" aria-hidden="true"></i> Tournaments</h2>
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap" }}>
          <label htmlFor="sport-filter" className="sr-only" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden" }}>
            Filter by sport
          </label>
          <select
            id="sport-filter"
            value={sportFilter}
            onChange={(e) => setSportFilter(e.target.value)}
            aria-label="Filter by sport"
          >
            <option value="">All Sports</option>
            {SPORTS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          {isAdmin && (
            <Link to="/create-tournament" className="btn btn-primary">
              <i className="fas fa-plus" aria-hidden="true"></i> Create Tournament
            </Link>
          )}
        </div>
      </div>

      {loading && (
        <div className="loading-state">
          <i className="fas fa-spinner fa-spin" aria-hidden="true"></i>
          <p>Loading tournaments...</p>
        </div>
      )}

      {error && (
        <div className="error" role="alert">
          <i className="fas fa-exclamation-circle" aria-hidden="true"></i> {error}
        </div>
      )}

      {!loading && tournaments.length === 0 ? (
        <div className="empty-state">
          <i className="fas fa-inbox" aria-hidden="true"></i>
          <p>No tournaments available yet</p>
          {isAdmin && (
            <Link to="/create-tournament" className="btn btn-primary">
              Create the first tournament
            </Link>
          )}
        </div>
      ) : (
        <div className="tournaments-grid">
          {tournaments.map((t) => (
            <div key={t._id} className="tournament-card">
              <div className="card-header">
                <h4><i className="fas fa-medal" aria-hidden="true"></i> {t.name}</h4>
                <span className="badge badge-primary" style={{ textTransform: "capitalize" }}>{t.sport}</span>
              </div>

              <div className="card-body">
                <p><i className="fas fa-map-marker-alt" aria-hidden="true"></i> <strong>{t.location}</strong></p>
                {t.startDate && (
                  <p>
                    <i className="fas fa-calendar" aria-hidden="true"></i>{" "}
                    {new Date(t.startDate).toLocaleDateString()}
                    {t.endDate ? ` – ${new Date(t.endDate).toLocaleDateString()}` : ""}
                  </p>
                )}
                {t.maxTeams && (
                  <p><i className="fas fa-users" aria-hidden="true"></i> Max Teams: {t.maxTeams}</p>
                )}
                <p className="card-description">{t.description || "No description provided"}</p>
              </div>

              <div className="card-footer">
                <Link to={`/teams/tournament/${t._id}`} className="btn btn-primary">
                  <i className="fas fa-users" aria-hidden="true"></i> Teams
                </Link>
                <Link to={`/matches/tournament/${t._id}`} className="btn btn-primary">
                  <i className="fas fa-calendar-alt" aria-hidden="true"></i> Matches
                </Link>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleDelete(t._id, t.name)}
                    className="btn btn-danger"
                    title="Delete tournament"
                  >
                    <i className="fas fa-trash" aria-hidden="true"></i>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Tournaments;
