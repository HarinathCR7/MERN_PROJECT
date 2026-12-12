import { Routes, Route, Navigate } from "react-router";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Tournaments from "./pages/Tournaments";
import CreateTournament from "./pages/CreateTournament";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import TeamList from "./pages/TeamList";
import CreateTeam from "./pages/CreateTeam";
import PlayerList from "./pages/PlayerList";
import AddPlayer from "./pages/AddPlayer";
import MatchList from "./pages/MatchList";
import CreateMatch from "./pages/CreateMatch";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import "./App.css";
import "./styles/PagesList.css";

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/tournaments" element={<Tournaments />} />
        <Route
          path="/create-tournament"
          element={
            <ProtectedRoute>
              <AdminRoute>
                <CreateTournament />
              </AdminRoute>
            </ProtectedRoute>
          }
        />
        <Route path="/teams/tournament/:tournamentId" element={<TeamList />} />
        <Route
          path="/create-team/:tournamentId"
          element={
            <ProtectedRoute>
              <CreateTeam />
            </ProtectedRoute>
          }
        />
        <Route path="/teams/:teamId/players" element={<PlayerList />} />
        <Route
          path="/teams/:teamId/add-player"
          element={
            <ProtectedRoute>
              <AddPlayer />
            </ProtectedRoute>
          }
        />
        <Route path="/matches/tournament/:tournamentId" element={<MatchList />} />
        <Route
          path="/create-match/:tournamentId"
          element={
            <ProtectedRoute>
              <AdminRoute>
                <CreateMatch />
              </AdminRoute>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/tournaments" replace />} />
      </Routes>
      <Footer />
    </>
  );
}

export default App;
