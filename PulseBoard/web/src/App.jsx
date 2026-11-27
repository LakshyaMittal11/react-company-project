import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Services from "./pages/Services";
import Incidents from "./pages/Incidents";
import CreateIncident from "./pages/CreateIncident";
import AssignedTickets from "./pages/AssignedTickets";
import IncidentDetails from "./pages/IncidentDetails";
import History from "./pages/History";
import PublicStatus from "./pages/PublicStatus";

import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";

function App() {
  return (
    <Routes>

      {/* Default Home Page */}

      <Route
        path="/"
        element={<PublicStatus />}
      />

      {/* Public Routes */}

      <Route
        path="/status"
        element={<PublicStatus />}
      />

      <Route
        path="/status/:userId"
        element={<PublicStatus />}
      />

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/signup"
        element={<Signup />}
      />

      {/* Protected Routes */}

      <Route element={<ProtectedRoute />}>

        <Route
          path="/dashboard"
          element={<DashboardLayout />}
        >

          <Route
            index
            element={<Dashboard />}
          />

          <Route
            path="services"
            element={<Services />}
          />

          <Route
            path="incidents"
            element={<Incidents />}
          />

          <Route
            path="create-incident"
            element={<CreateIncident />}
          />

          <Route
            path="assigned-tickets"
            element={<AssignedTickets />}
          />

          <Route
            path="incidents/:id"
            element={<IncidentDetails />}
          />

          <Route
            path="history"
            element={<History />}
          />

        </Route>

      </Route>

      {/* Invalid Routes */}

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}

export default App;