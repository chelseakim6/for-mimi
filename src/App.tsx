import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useApp } from './hooks/useApp';
import { Welcome } from './pages/Welcome';
import { Onboarding } from './pages/Onboarding';
import { Dashboard } from './pages/Dashboard';
import { Checkin } from './pages/Checkin';
import { Insights } from './pages/Insights';
import { VetPrep } from './pages/VetPrep';
import { QualityOfLife } from './pages/QualityOfLife';
import { MemoryBook } from './pages/MemoryBook';

function App() {
  const app = useApp();

  return (
    <BrowserRouter>
      <div className="app-container">
        <Routes>
          {/* Welcome & Onboarding */}
          <Route
            path="/"
            element={
              app.isOnboarded ? <Navigate to="/home" replace /> : <Welcome />
            }
          />
          <Route
            path="/onboarding"
            element={
              app.isOnboarded ? <Navigate to="/home" replace /> : <Onboarding app={app} />
            }
          />

          {/* Main app routes (require onboarding) */}
          <Route
            path="/home"
            element={
              !app.isOnboarded ? <Navigate to="/" replace /> : <Dashboard app={app} />
            }
          />
          <Route
            path="/checkin"
            element={
              !app.isOnboarded ? <Navigate to="/" replace /> : <Checkin app={app} />
            }
          />
          <Route
            path="/insights"
            element={
              !app.isOnboarded ? <Navigate to="/" replace /> : <Insights app={app} />
            }
          />
          <Route
            path="/vet-prep"
            element={
              !app.isOnboarded ? <Navigate to="/" replace /> : <VetPrep app={app} />
            }
          />
          <Route
            path="/quality-of-life"
            element={
              !app.isOnboarded ? <Navigate to="/" replace /> : <QualityOfLife app={app} />
            }
          />
          <Route
            path="/memory-book"
            element={
              !app.isOnboarded ? <Navigate to="/" replace /> : <MemoryBook app={app} />
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
