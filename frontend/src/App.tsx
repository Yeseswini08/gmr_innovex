import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from './contexts/AuthContext';
import { ProjectProvider } from './contexts/ProjectContext';
import { useAuth } from './contexts/AuthContext';

import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Projects from './components/Projects';
import ProjectDetail from './components/ProjectDetail';
import NewProject from './components/NewProject';
import EditProject from './components/EditProject';
import PPTPage from './components/PPTPage';
import Engagements from './components/Engagements';
import NewEngagement from './components/NewEngagement';
import EditEngagement from './components/EditEngagement';
import EngagementDetail from './components/EngagementDetail';
import Startups from './components/Startups';
import StartupDetails from './components/StartupDetails';
import ProjectDetails from './components/ProjectDetails'; // ✅ new import



const queryClient = new QueryClient();

// Protected Route wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }
  
  return user ? <>{children}</> : <Navigate to="/login" />;
};

const AppRoutes = () => {
  const { user } = useAuth();
  
  return (
    <Routes>
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
      
      <Route path="/dashboard" element={
        <ProtectedRoute><Dashboard /></ProtectedRoute>
      } />
      
      <Route path="/projects" element={
        <ProtectedRoute><Projects /></ProtectedRoute>
      } />
      <Route path="/projects/:id" element={
        <ProtectedRoute><ProjectDetail /></ProtectedRoute>
      } />
      <Route path="/edit-project/:id" element={
        <ProtectedRoute><EditProject /></ProtectedRoute>
      } />
      <Route path="/new-project" element={
        <ProtectedRoute><NewProject /></ProtectedRoute>
      } />

      <Route path="/engagements" element={
        <ProtectedRoute><Engagements /></ProtectedRoute>
      } />
      <Route path="/new-engagement" element={
        <ProtectedRoute><NewEngagement /></ProtectedRoute>
      } />
      <Route path="/engagements/:id" element={
        <ProtectedRoute><EngagementDetail /></ProtectedRoute>
      } />
      <Route path="/edit-engagement/:id" element={
        <ProtectedRoute><EditEngagement /></ProtectedRoute>
      } />

      {/* Startups */}
      <Route path="/startups" element={
        <ProtectedRoute><Startups /></ProtectedRoute>
      } />
      <Route path="/startups/:id" element={    // ✅ new route
        <ProtectedRoute><StartupDetails /></ProtectedRoute>
      } />
      <Route path="/projects/:projectId" element={    // ✅ new route
        <ProtectedRoute><ProjectDetails /></ProtectedRoute>
      } />

      <Route path="/ppt" element={
        <ProtectedRoute><PPTPage /></ProtectedRoute>
      } />

      <Route path="/" element={<Navigate to="/dashboard" />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <ProjectProvider>
          <div className="min-h-screen bg-slate-50">
            <BrowserRouter future={{
    v7_startTransition: true,
    v7_relativeSplatPath: true,
  }}>
              <AppRoutes />
            </BrowserRouter>
          </div>
        </ProjectProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
