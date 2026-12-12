import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router";
import API from "../services/api";
import { useToast } from "../context/useToast";
import { getAuthState } from "../utils/auth";

const PlayerList = () => {
  const { teamId } = useParams();
  const navigate = useNavigate();
  const [players, setPlayers] = useState([]);
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { isAdmin, user } = getAuthState();
  const { addToast } = useToast();

  const fetchPlayers = useCallback(async () => {
    try {
      setLoading(true);
      const [playersRes, teamRes] = await Promise.all([
        API.get(`/players/team/${teamId}`),
        API.get(`/teams/${teamId}`).catch(() => ({ data: null }))
      ]);
      setPlayers(playersRes.data);
      setTeam(teamRes.data);
      setError("");
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to load players";
      setError(msg);
      addToast({ type: "error", message: msg });
    } finally {
      setLoading(false);
    }
  }, [teamId, addToast]);

  useEffect(() => {
    fetchPlayers();
  }, [fetchPlayers]);

  const isOwner = team?.createdBy?._id === user?.id || team?.createdBy === user?.id;
  const canManage = isAdmin || isOwner;

  const handleDelete = async (playerId, name) => {
    if (!window.confirm(`Remove player "${name}"?`)) return;
    try {
      await API.delete(`/players/${playerId}`);
      setPlayers((prev) => prev.filter((p) => p._id !== playerId));
      addToast({ type: "success", message: "Player removed" });
    } catch (err) {
      addToast({ type: "error", message: err.response?.data?.message || "Failed to remove player" });
    }
  };

  const handleBack = () => {
    const tournamentId = team?.tournament?._id || team?.tournament;
    if (tournamentId) {
      navigate(`/teams/tournament/${tournamentId}`);
    } else {
      navigate(-1);
    }
  };

  return (
    <div className="players-container">
      <div className="page-header">
        <div>
          <button type="button" onClick={handleBack} className="btn btn-back">← Back</button>
          <h2>
            <i className="fas fa-user-group" aria-hidden="true"></i>{" "}
            {team ? `${team.name} — Players` : "Team Players"}
          </h2>
        </div>
        {canManage && (
          <Link to={`/teams/${teamId}/add-player`} className="btn btn-primary">
            <i className="fas fa-plus" aria-hidden="true"></i> Add Player
          </Link>
        )}
      </div>

      {loading && (
        <div className="loading-state">
          <i className="fas fa-spinner fa-spin" aria-hidden="true"></i>
          <p>Loading players...</p>
        </div>
      )}

      {error && (
        <div className="error" role="alert">
          <i className="fas fa-exclamation-circle" aria-hidden="true"></i> {error}
        </div>
      )}

      {!loading && players.length === 0 ? (
        <div className="empty-state">
          <i className="fas fa-inbox" aria-hidden="true"></i>
          <p>No players in this team yet</p>
          {canManage && (
            <Link to={`/teams/${teamId}/add-player`} className="btn btn-primary">
              Add the first player
            </Link>
          )}
        </div>
      ) : (
        <div className="players-grid">
          {players.map((p) => (
            <div key={p._id} className="player-card">
              <div className="card-header">
                <h4><i className="fas fa-person" aria-hidden="true"></i> {p.name}</h4>
                <span className="badge badge-primary">{p.role}</span>
              </div>

              <div className="card-body">
                <p><i className="fas fa-birthday-cake" aria-hidden="true"></i> <strong>Age:</strong> {p.age}</p>
                <p><i className="fas fa-dumbbell" aria-hidden="true"></i> <strong>Sport:</strong> <span style={{ textTransform: "capitalize" }}>{p.sport}</span></p>
              </div>

              {canManage && (
                <div className="card-footer">
                  <button
                    type="button"
                    onClick={() => handleDelete(p._id, p.name)}
                    className="btn btn-danger"
                    title="Remove player"
                  >
                    <i className="fas fa-trash" aria-hidden="true"></i> Remove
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

export default PlayerList;
