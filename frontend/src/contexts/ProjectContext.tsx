import * as React from 'react';
import { createContext, useContext, useState, useEffect } from 'react';

export interface ProgressUpdate {
  id: string;
  author: string;
  date: string;
  update: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  objective?: string;
  owner: string;
  innovexSpoc: string;
  status: string;
  businessSegment: string;
  commencementDate: string;
  completionDate?: string;
  duration: number;
  inOut?: string;
  deploymentLikelihood: string;
  businessImpact: string;
  scalabilityScore?: {
    technical: string;
    operational: string;
    integration: string;
  };
  kpis: {
    operationalEfficiency: number;
    userExperience: number;
    complianceSafety: number;
  };
  nextSteps?: string;
  startupName: string;
  startupDescription?: string;
  startupWebsite?: string;
  startupLocation?: string;
  startupStage?: string;
  fundingRaised?: string;
  incubationDetails?: string;
  founderName?: string;
  founderEmail?: string;
  founderPhone?: string;
  photos?: string[];
  progressUpdates: Array<{
    id: string;
    author: string;
    date: string;
    update: string;
  }>;
  priority?: number;
  customKpis?: Array<{ name: string; value: number }>;
  location: string;
  techDescription?: string;
  strategicSelection?: string;
  businessImpactDescription?: string;
  techTypes?: string[];
  files: { name: string; type: string; data: string }[];
}
interface ScalabilityScore {
  technical?: "High" | "Medium" | "Low";
  operational?: "High" | "Medium" | "Low";
  integration?: "High" | "Medium" | "Low";
}

export interface ProjectContextType {
  projects: Project[];
  loading: boolean;
  error: string | null;
  getProject: (id: string) => Promise<Project | undefined>;
  addProject: (project: Omit<Project, 'id'>) => Promise<void>;
  updateProject: (id: string, project: Omit<Project, 'id'>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  refreshProjects: () => Promise<void>;
  fetchFilteredProjects: (filters: {
    status?: string;
    businessSegment?: string;
    deploymentLikelihood?: string;
    businessImpact?: string;
    location?: string;
    name?: string;
    scalabilityScore?: ScalabilityScore;
  }) => Promise<Project[]>;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

const getApiUrl = () => {
  if (import.meta.env.DEV) return '/api';
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl) return envUrl.endsWith('/api') ? envUrl : `${envUrl}/api`;
  return 'https://projects-2-4rox.onrender.com/api';
};

const API_URL = getApiUrl();

export const ProjectProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProjects = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/projects/list?limit=100`);
      if (!response.ok) throw new Error('Failed to fetch projects');
      const data = await response.json();
      setProjects(data);
    } catch (err: any) {
      console.error('Error fetching projects:', err);
      setError(err.message || 'Failed to load projects');
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();

    // Keep-alive ping
    const keepAlive = setInterval(async () => {
      try {
        await fetch(`${API_URL}/keepalive`);
      } catch {}
    }, 5 * 60 * 1000);
    return () => clearInterval(keepAlive);
  }, []);

  const addProject = async (project: Omit<Project, 'id'>) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(project),
      });
      if (!response.ok) throw new Error('Failed to add project');
      const newProject = await response.json();
      setProjects(prev => [...prev, newProject]);
    } catch (err: any) {
      console.error('Error adding project:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateProject = async (id: string, projectData: Omit<Project, 'id'>) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/projects/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(projectData),
      });
      if (!response.ok) throw new Error('Failed to update project');
      const updatedProject = await response.json();
      setProjects(prev => prev.map(p => (p.id === id ? { ...updatedProject, id } : p)));
    } catch (err: any) {
      console.error('Error updating project:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteProject = async (id: string) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/projects/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete project');
      setProjects(prev => prev.filter(p => p.id !== id));
    } catch (err: any) {
      console.error('Error deleting project:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getProject = async (id: string) => {
    try {
      const response = await fetch(`${API_URL}/projects/${id}`);
      if (!response.ok) throw new Error('Failed to fetch project');
      return await response.json();
    } catch (err) {
      console.error('Error fetching project:', err);
      return undefined;
    }
  };

  const refreshProjects = async () => fetchProjects();

  const fetchFilteredProjects = async (filters: any) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.businessSegment) params.append('business_segment', filters.businessSegment);
      if (filters.deploymentLikelihood) params.append('deployment_likelihood', filters.deploymentLikelihood);
      if (filters.businessImpact) params.append('business_impact', filters.businessImpact);
      if (filters.location) params.append('location', filters.location);
      if (filters.name) params.append('search', filters.name);

      const response = await fetch(`${API_URL}/projects/list${params.toString() ? `?${params.toString()}&limit=100` : '?limit=100'}`, {
        headers: { 'Cache-Control': 'no-cache' },
      });
      if (!response.ok) throw new Error('Failed to fetch filtered projects');
      const data = await response.json();
      console.log('📊 Filtered projects:', data.length);
      setProjects(data);
      return data;
    } catch (err: any) {
      console.error('Error fetching filtered projects:', err);
      setProjects([]);
      return [];
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProjectContext.Provider value={{
      projects,
      loading,
      error,
      getProject,
      addProject,
      updateProject,
      deleteProject,
      refreshProjects,
      fetchFilteredProjects,
    }}>
      {children}
    </ProjectContext.Provider>
  );
};

export const useProjects = () => {
  const context = useContext(ProjectContext);
  if (!context) throw new Error('useProjects must be used within ProjectProvider');
  return context;
};
