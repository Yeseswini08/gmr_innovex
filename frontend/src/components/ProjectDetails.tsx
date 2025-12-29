import * as React from 'react';
import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from './Layout';
import { Button } from '@/components/ui/button';
import { getApiUrl } from '@/utils/api';
import { ArrowLeft } from 'lucide-react';

const API_URL = getApiUrl();

const ProjectDetails = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProject = async () => {
      const response = await fetch(`${API_URL}/projects/${projectId}`);
      const data = await response.json();
      setProject(data);
      setLoading(false);
    };
    fetchProject();
  }, [projectId]);

  if (loading) return <div className="p-20 text-center">Loading...</div>;

  return (
    <Layout>
      <div className="max-w-3xl mx-auto p-6">
        <Button variant="outline" onClick={() => navigate(-1)} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>

        <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
          <div className="bg-blue-600 p-8 text-white">
            <h1 className="text-3xl font-bold">{project?.title}</h1>
            <p className="mt-2 opacity-80 border-t border-blue-400 pt-2 text-sm uppercase">Project Overview</p>
          </div>
          <div className="p-8">
            <p className="text-gray-700 text-lg leading-relaxed whitespace-pre-wrap">
              {project?.description || "No description available for this project."}
            </p>
            
            <div className="mt-8 pt-8 border-t flex gap-8">
              <div>
                <p className="text-xs text-gray-400 font-bold uppercase">Status</p>
                <p className="text-blue-600 font-semibold">{project?.status || 'Active'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ProjectDetails;