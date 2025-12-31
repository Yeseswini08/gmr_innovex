import * as React from 'react';
import { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from './Layout';
import { Button } from '@/components/ui/button';
import { getApiUrl } from '@/utils/api';
import { Loader2, ArrowLeft, Building2, Briefcase } from 'lucide-react';
const API_URL = getApiUrl();

const StartupDetails = () => {
  const { id } = useParams(); // Gets ID from URL
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);

        // Try fetching by id/path param first
        let response = await fetch(`${API_URL}/startups/${id}`);

        // If direct fetch failed (404 or other), try searching by name
        if (!response.ok) {
          console.warn(`Startup fetch by id failed (${response.status}). Trying search by name...`);
          const searchUrl = `${API_URL}/startups${id ? `?search=${encodeURIComponent(id)}` : ''}`;
          const searchResp = await fetch(searchUrl);
          if (searchResp.ok) {
            const list = await searchResp.json();
            if (Array.isArray(list) && list.length > 0) {
              // Prefer exact (case-insensitive) name match, else first
              const decoded = decodeURIComponent(id || '');
              const found = list.find((s: any) => s.startupName && s.startupName.toLowerCase() === decoded.toLowerCase()) || list[0];

              // If the found item has an id, attempt to fetch its full details
              if (found && (found.id || found._id)) {
                const finalId = found.id || found._id;
                const finalResp = await fetch(`${API_URL}/startups/${finalId}`);
                if (finalResp.ok) {
                  const finalData = await finalResp.json();
                  setData(finalData);
                  return;
                }
              }

              setData(found);
              return;
            }
          }

          // nothing found via search
          setData(null);
          return;
        }

        // Direct fetch succeeded
        const result = await response.json();
        setData(result);
      } catch (error) {
        console.error("Error:", error);
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin" /></div>;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto p-6">
        <Link to="/startups">
          <Button variant="ghost" className="mb-4"><ArrowLeft className="w-4 h-4 mr-2"/> Back</Button>
        </Link>

        {/* Startup Card */}
        <div className="bg-white border rounded-xl p-6 shadow-sm mb-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-blue-50 rounded-lg"><Building2 className="text-blue-600" /></div>
            <h1 className="text-3xl font-bold">{data?.startupName}</h1>
          </div>
          
          <div className="grid grid-cols-3 gap-6 text-sm">
            <div><p className="text-gray-500">Founder</p><p className="font-medium text-base">{data?.founderName}</p></div>
            <div><p className="text-gray-500">Location</p><p className="font-medium text-base">{data?.startupLocation || 'N/A'}</p></div>
            <div><p className="text-gray-500">Stage</p><p className="font-medium text-base">{data?.startupStage || 'N/A'}</p></div>
            <div><p className="text-gray-500">Projects Handling</p><p className="font-medium text-base">{data?.projects?.length || 0}</p></div>
            <div><p className="text-gray-500">Phone Number</p><p className="font-medium text-base">{data?.founderPhone || 'N/A'}</p></div>
            <div><p className="text-gray-500">domain</p><p className="font-medium text-base">{data?.domain || 'N/A'}</p></div>
          </div>
        </div>

        {/* Projects List */}
        <h2 className="text-xl font-semibold mb-4">Projects</h2>
        <div className="space-y-3">
          {data?.projects?.map((project: any, index: number) => (
  <Link 
    key={project.id} 
    to={`/projects/${project.id}`} 
    className="block p-4 bg-white border rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all group"
  >
    <div className="flex justify-between items-center">
      <div className="flex items-center gap-3">
        <span className="font-medium text-gray-500">{index + 1}.</span> {/* Serial number */}
        <span className="font-medium text-gray-900">{project.name}</span>
      </div>
                <span className="text-blue-600 text-sm">View Details →</span>
              </div>
            </Link>
          ))}
          {data?.projects?.length === 0 && <p className="text-gray-500 italic">No projects found.</p>}
        </div>
      </div>
    </Layout>
  );
};

export default StartupDetails;