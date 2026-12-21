import { BrowserRouter, Routes, Route } from "react-router-dom";

import Landing from "./pages/Landing.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Scanner from "./pages/Scanner.jsx";
import Results from "./pages/Results.jsx";
import Vault from "./pages/Vault.jsx";
import WorkspaceLayout from "./layouts/WorkspaceLayout.jsx";
import Settings from "./pages/Settings.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public landing page */}
        <Route path="/" element={<Landing />} />

        {/* Login and sign up pages */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Shared workspace layout */}
        <Route element={<WorkspaceLayout />}>
          <Route path="/dashboard" element={<Dashboard />}></Route>
          <Route path="/settings" element={<Settings />} />
          <Route path="/scanner" element={<Scanner />} />
          <Route path="/results" element={<Results />} />
          <Route path="/vault" element={<Vault />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
