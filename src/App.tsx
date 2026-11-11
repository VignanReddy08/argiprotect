import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';

// Pages
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import DetectPage from './pages/DetectPage';
import DiseasesPage from './pages/DiseasesPage';
import SprayRecommendationsPage from './pages/SprayRecommendationsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import EdgeCloudPage from './pages/EdgeCloudPage';
import ScanHistoryPage from './pages/ScanHistoryPage';
import MethodologyPage from './pages/MethodologyPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<LandingPage />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="detect" element={<DetectPage />} />
          <Route path="diseases" element={<DiseasesPage />} />
          <Route path="spray-recommendations" element={<SprayRecommendationsPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="edge-cloud" element={<EdgeCloudPage />} />
          <Route path="history" element={<ScanHistoryPage />} />
          <Route path="methodology" element={<MethodologyPage />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
