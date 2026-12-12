import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router";
import API from "../services/api";
import { useToast } from "../context/useToast";
import { getAuthState } from "../utils/auth";

const TeamList = () => {
  const { tournamentId } = useParams();
  const [teams, setTeams] = useState([]);
  const [tournament, setTournament] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { isAuthenticated, isAdmin, user } = getAuthState();
  const { addToast } = useToast();

  const fetchTeams = useCallback(async () => {
    try {
      setLoading(true);
      const [teamsRes, tournamentRes] = await Promise.all([
        API.get(`/teams/tournament/${tournamentId}`),
        API.get(`/tournaments/${tournamentId}`).catch(() => ({ data: null }))
      ]);
      setTeams(teamsRes.data);
      setTournament(tournamentRes.data);
      setError("");
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to load teams";
      setError(msg);
      addToast({ type: "error", message: msg });
    } finally {
      setLoading(false);
    }
  }, [tournamentId, addToast]);

  useEffect(() => {
    fetchTeams();
  }, [fetchTeams]);

  const handleDelete = async (teamId, name) => {
    if (!window.confirm(`Delete team "${name}"?`)) return;
    try {
      await API.delete(`/teams/${teamId}`);
      setTeams((prev) => prev.filter((t) => t._id !== teamId));
      addToast({ type: "success", message: "Team deleted" });
    } catch (err) {
      addToast({ type: "error", message: err.response?.data?.message || "Failed to delete team" });
    }
  };

  return (
    <div className="teams-container">
      <div className="page-header">
        <div>
          <Link to="/tournaments" className="btn btn-back">← Back to Tournaments</Link>
          <h2>
            <i className="fas fa-users" aria-hidden="true"></i>{" "}
            {tournament ? `${tournament.name} — Teams` : "Teams"}
          </h2>
        </div>
        {isAuthenticated && (
          <Link to={`/create-team/${tournamentId}`} className="btn btn-primary">
            <i className="fas fa-plus" aria-hidden="true"></i> Create Team
          </Link>
        )}
      </div>

      {loading && (
        <div className="loading-state">
          <i className="fas fa-spinner fa-spin" aria-hidden="true"></i>
          <p>Loading teams...</p>
        </div>
      )}

      {error && (
        <div className="error" role="alert">
          <i className="fas fa-exclamation-circle" aria-hidden="true"></i> {error}
        </div>
      )}

      {!loading && teams.length === 0 ? (
        <div className="empty-state">
          <i className="fas fa-inbox" aria-hidden="true"></i>
          <p>No teams in this tournament yet</p>
          {isAuthenticated && (
            <Link to={`/create-team/${tournamentId}`} className="btn btn-primary">
              Create the first team
            </Link>
          )}
        </div>
      ) : (
        <div className="teams-grid">
          {teams.map((team) => {
            const isOwner = team.createdBy?._id === user?.id || team.createdBy === user?.id;
            const canManage = isAdmin || isOwner;
            return (
              <div key={team._id} className="team-card">
                <div className="card-header">
                  <h4><i className="fas fa-shield" aria-hidden="true"></i> {team.name}</h4>
                  <span className="badge badge-primary" style={{ textTransform: "capitalize" }}>{team.sport}</span>
                </div>

                <div className="card-body">
                  {team.createdBy?.name && (
                    <p><i className="fas fa-user" aria-hidden="true"></i> Manager: <strong>{team.createdBy.name}</strong></p>
                  )}
                </div>

                <div className="card-footer">
                  <Link to={`/teams/${team._id}/players`} className="btn btn-primary">
                    <i className="fas fa-user-group" aria-hidden="true"></i> Players
                  </Link>
                  {canManage && (
                    <>
                      <Link to={`/teams/${team._id}/add-player`} className="btn btn-primary">
                        <i className="fas fa-user-plus" aria-hidden="true"></i> Add Player
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(team._id, team.name)}
                        className="btn btn-danger"
                        title="Delete team"
                      >
                        <i className="fas fa-trash" aria-hidden="true"></i>
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TeamList;
