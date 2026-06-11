import { Toaster } from "@/components/ui/toaster";
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClientInstance } from '@/lib/query-client';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/lib/AuthContext';

import Layout from '@/components/Layout';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import ThreatHunting from '@/pages/ThreatHunting';
import ApiAbuse from '@/pages/ApiAbuse';
import AssetMonitoring from '@/pages/AssetMonitoring';
import AlertCenter from '@/pages/AlertCenter';
import Investigations from '@/pages/Investigations';
import AiInsights from '@/pages/AiInsights';
import Reports from '@/pages/Reports';
import Settings from '@/pages/Settings';

function AppRoutes() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/threat-hunting" element={<ThreatHunting />} />
          <Route path="/api-abuse" element={<ApiAbuse />} />
          <Route path="/assets" element={<AssetMonitoring />} />
          <Route path="/alerts" element={<AlertCenter />} />
          <Route path="/investigations" element={<Investigations />} />
          <Route path="/ai-insights" element={<AiInsights />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster />
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <AppRoutes />
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App;