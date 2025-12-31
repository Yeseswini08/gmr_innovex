import * as React from 'react';
import { useState, useEffect, useMemo } from 'react';
import Layout from './Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { getApiUrl } from '@/utils/api';
import { Loader, Search, Eye, Phone, Building, User, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useNavigate, useSearchParams } from 'react-router-dom';
import StartupDetails from './StartupDetails';

const API_URL = getApiUrl();

interface Startup {
  _id: string;
  startupName: string;
  founderName: string | null;
  founderPhone: string | null;
  founderEmail: string | null;
  domain: string;
  projectIds: string[];
  projectCount: number;
  startupLocation?: string | null;
  startupStage?: string | null;
  startupWebsite?: string | null;
  fundingRaised?: string | null;
}
const Startups = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // navigation switched to <Link /> components
  const [searchTerm, setSearchTerm] = useState('');
  const [startups, setStartups] = useState<Startup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Debounce search function
  const debounce = (func: (...args: any[]) => void, wait: number) => {
    let timeout: ReturnType<typeof setTimeout> | undefined;
    return function executedFunction(...args: any[]) {
      const later = () => {
        if (timeout) clearTimeout(timeout);
        func(...args);
      };
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  };

  // Fetch startups from API
  const fetchStartups = async (search?: string) => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (search && search.trim()) {
        params.append('search', search.trim());
      }

      const url = `${API_URL}/startups${params.toString() ? `?${params.toString()}` : ''}`;
      console.log('🔄 Fetching startups from API:', url);

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch startups: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ Fetched startups from database:', data.length, 'startups');

      // Transform data to match interface
        const transformedStartups: Startup[] = data.map((startup: any) => ({
  _id: startup.id,  // Backend uses 'id', not '_id'
  startupName: startup.startupName,
  founderName: startup.founderName || 'N/A',
  founderPhone: startup.founderPhone || 'N/A',
  founderEmail: startup.founderEmail || null,
  domain: startup.domain || 'N/A',
  projectIds: startup.projects ? startup.projects.map((p: any) => p.id) : [],  // Use 'projects' from backend
  projectCount: startup.projects ? startup.projects.length : 0,  // Use 'projects' from backend
  startupLocation: startup.startupLocation || null,
  startupStage: startup.startupStage || null,
  startupWebsite: startup.startupWebsite || null,
  fundingRaised: startup.fundingRaised || null,
}));


      setStartups(transformedStartups);
    } catch (err) {
      console.error('❌ Error fetching startups:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch startups');
      setStartups([]);
    } finally {
      setLoading(false);
    }
  };

  // Debounced search function
  const debouncedSearch = useMemo(
    () => debounce((search: string) => fetchStartups(search), 300),
    []
  );

  // Initial fetch
  useEffect(() => {
    fetchStartups();
  }, []);

  // Search effect
  useEffect(() => {
    if (searchTerm.trim()) {
      debouncedSearch(searchTerm);
    } else {
      fetchStartups();
    }
  }, [searchTerm]);

  // removed programmatic navigation in favor of <Link />

  return (
    <Layout>
      <div className="w-full h-screen flex flex-col bg-white">
        {/* Header */}
        <div className="flex-shrink-0 px-4 sm:px-6 lg:px-8 py-4 border-b border-gray-200 bg-white">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
  <Activity className="w-8 h-10 text-purple-500" /> {/* colored & animated icon */}
  Startups ({startups.length})
</h1>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search startups..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-48 h-9 text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Table Content */}
        <div className="flex-1 overflow-y-auto hide-scrollbar bg-gray-50">
          <div className="px-4 sm:px-6 lg:px-8 py-4">
            {loading ? (
              <div className="text-center py-12">
                <Loader className="w-8 h-8 animate-spin mx-auto mb-4 text-gray-400" />
                <div className="text-gray-500 text-lg">Loading startups...</div>
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <div className="text-red-500 text-lg mb-4">Error loading startups</div>
                <div className="text-gray-500 text-sm mb-4">{error}</div>
                <Button 
                  onClick={() => fetchStartups(searchTerm)}
                  variant="outline"
                >
                  Retry
                </Button>
              </div>
            ) : startups.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-500 text-lg">
                  {searchTerm ? 'No startups match your search' : 'No startups found'}
                </div>
                {searchTerm && (
                  <Button
                    variant="outline"
                    onClick={() => setSearchTerm('')}
                    className="mt-4"
                  >
                    Clear Search
                  </Button>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider w-16"></th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Startup Name</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Founder Name</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Phone Number</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Domain</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Location</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Stage</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Projects</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Action</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {startups.map((startup, index) => (
                        <tr key={startup._id} 
                        className="hover:bg-gray-50 transition-colors cursor-pointer"
                        onClick={() => navigate(`/startups/${startup._id}`)}>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className="text-sm font-medium text-gray-600">{index + 1}</span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center">
                              <Building className="w-4 h-4 text-blue-600 mr-2" />
                              <div className="text-sm font-medium text-gray-900 max-w-xs truncate" title={startup.startupName}>
                                {startup.startupName}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="flex items-center">
                              <User className="w-4 h-4 text-gray-400 mr-2" />
                              <span className="text-sm text-gray-700">{startup.founderName}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="flex items-center">
                              <Phone className="w-4 h-4 text-gray-400 mr-2" />
                              {startup.founderPhone !== 'N/A' ? (
                                <a href={`tel:${startup.founderPhone}`} className="text-sm text-blue-600 hover:text-blue-700 hover:underline" onClick={(e) => e.stopPropagation()}>
                                  {startup.founderPhone}
                                </a>
                              ) : (
                                <span className="text-sm text-gray-400">{startup.founderPhone}</span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <Badge variant="outline" className="text-xs">{startup.domain}</Badge>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className="text-sm text-gray-600">{startup.startupLocation || 'N/A'}</span>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className="text-sm text-gray-600">{startup.startupStage || 'N/A'}</span>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <Badge variant="secondary" className="text-xs">
                              {startup.projectCount} {startup.projectCount === 1 ? 'project' : 'projects'}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <Link
                              to={`/startups/${startup._id}`}
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center text-blue-600 hover:text-blue-700 hover:bg-blue-50 px-2 py-1 rounded text-sm"
                            >
                              <Eye className="w-4 h-4 mr-1" /> View
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Pagination placeholder */}
                <div className="px-4 py-3 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
                  <div className="flex items-center text-sm text-gray-700">
                    <span>Rows</span>
                    <select className="ml-2 border border-gray-300 rounded px-2 py-1 text-sm">
                      <option>25</option>
                      <option>50</option>
                      <option>100</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" disabled>&lt;&lt;</Button>
                    <Button variant="outline" size="sm" disabled>&gt;&gt;</Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </Layout>
  );
};

export default Startups;
