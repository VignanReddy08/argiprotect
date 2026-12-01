import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';

import DashboardPage from './pages/DashboardPage';
import DetectPage from './pages/DetectPage';
import DiseasesPage from './pages/DiseasesPage';
import SprayRecommendationsPage from './pages/SprayRecommendationsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import ScanHistoryPage from './pages/ScanHistoryPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="detect" element={<DetectPage />} />
          <Route path="diseases" element={<DiseasesPage />} />
          <Route path="spray-recommendations" element={<SprayRecommendationsPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="history" element={<ScanHistoryPage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
