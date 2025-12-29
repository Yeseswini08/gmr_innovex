
import * as React from 'react';
import { Navigate } from 'react-router-dom';
import { AuthProvider } from '../contexts/AuthContext';
import { ProjectProvider } from '../contexts/ProjectContext';
import Login from '../components/Login';
import Dashboard from '../components/Dashboard';
import ProjectDetail from '../components/ProjectDetail';
import NewProject from '../components/NewProject';
import { useAuth } from '../contexts/AuthContext';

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

const Index = () => {
  return (
    <AuthProvider>
      <ProjectProvider>
        <div className="min-h-screen bg-slate-50">
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        </div>
      </ProjectProvider>
    </AuthProvider>
  );
};

export default Index;
