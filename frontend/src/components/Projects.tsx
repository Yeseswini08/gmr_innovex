import * as React from 'react';
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useProjects, Project } from '../contexts/ProjectContext';
import Layout from './Layout';
import ProjectFilters from './ProjectFilters';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Plus, Loader2, Search, Eye, ChevronDown, Flag,ClipboardList } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';

// Debounce function to limit API calls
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

const Projects = () => {
  const { user } = useAuth();
  const { projects, loading: contextLoading, error: contextError, fetchFilteredProjects } = useProjects();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  // Initialize filters from URL parameters
  const [filters, setFilters] = useState({
    status: searchParams.get('status') || '',
    businessSegment: searchParams.get('businessSegment') || '',
    deploymentLikelihood: searchParams.get('deploymentLikelihood') || '',
    businessImpact: searchParams.get('businessImpact') || '',
    location: searchParams.get('location') || ''
  });
  const [searchTitle, setSearchTitle] = useState(''); // Search by title
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [localLoading, setLocalLoading] = useState(false);

  // Update filters when URL parameters change (e.g., navigation from dashboard)
  useEffect(() => {
    const urlStatus = searchParams.get('status') || '';
    const urlBusinessSegment = searchParams.get('businessSegment') || '';
    const urlDeploymentLikelihood = searchParams.get('deploymentLikelihood') || '';
    const urlBusinessImpact = searchParams.get('businessImpact') || '';
    const urlLocation = searchParams.get('location') || '';
    
    // Only update if different to avoid infinite loops
    if (
      urlStatus !== filters.status ||
      urlBusinessSegment !== filters.businessSegment ||
      urlDeploymentLikelihood !== filters.deploymentLikelihood ||
      urlBusinessImpact !== filters.businessImpact ||
      urlLocation !== filters.location
    ) {
      setFilters({
        status: urlStatus,
        businessSegment: urlBusinessSegment,
        deploymentLikelihood: urlDeploymentLikelihood,
        businessImpact: urlBusinessImpact,
        location: urlLocation
      });
    }
  }, [searchParams]);

  // Update URL when filters change from UI (manual filter changes)
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.status) params.set('status', filters.status);
    if (filters.businessSegment) params.set('businessSegment', filters.businessSegment);
    if (filters.deploymentLikelihood) params.set('deploymentLikelihood', filters.deploymentLikelihood);
    if (filters.businessImpact) params.set('businessImpact', filters.businessImpact);
    if (filters.location) params.set('location', filters.location);
    
    const newUrl = params.toString() ? `?${params.toString()}` : window.location.pathname;
    const currentUrl = window.location.search ? `?${window.location.search}` : window.location.pathname;
    
    // Only update URL if it's different to avoid unnecessary navigation
    if (newUrl !== currentUrl) {
      window.history.replaceState({}, '', newUrl);
      // Update searchParams to reflect the change
      const newSearchParams = new URLSearchParams(params);
      // Use navigate with replace to avoid adding to history
      navigate(window.location.pathname + (newSearchParams.toString() ? `?${newSearchParams.toString()}` : ''), { replace: true });
    }
  }, [filters, navigate]);

  // Combined search and filter function using context projects
  const searchAndFilterProjects = () => {
    setLocalLoading(true);
    try {
      console.log('🔄 Filtering projects from context. Total projects:', projects.length);
      
      let filtered = [...projects];
      // Apply filters
      if (filters.status) {
        filtered = filtered.filter(p => p.status === filters.status);
      }
      if (filters.businessSegment) {
        filtered = filtered.filter(p => p.businessSegment === filters.businessSegment);
      }
      if (filters.deploymentLikelihood) {
        filtered = filtered.filter(p => p.deploymentLikelihood === filters.deploymentLikelihood);
      }
      if (filters.businessImpact) {
        filtered = filtered.filter(p => p.businessImpact === filters.businessImpact);
      }
      if (filters.location) {
        filtered = filtered.filter(p => p.location === filters.location);
      }
      if (searchTitle.trim()) {
        const searchTerm = searchTitle.trim().toLowerCase();
        filtered = filtered.filter(p => 
          p.name.toLowerCase().includes(searchTerm) ||
          p.startupName.toLowerCase().includes(searchTerm) ||
          p.owner.toLowerCase().includes(searchTerm)
        );
      }
      
      setFilteredProjects(filtered);
      console.log('✅ Filtered projects:', filtered.length, 'out of', projects.length);
    } catch (error) {
      console.error('Error filtering projects:', error);
      setFilteredProjects([]);
    } finally {
      setLocalLoading(false);
    }
  };

  // Debounced search function
  const debouncedSearch = debounce(searchAndFilterProjects, 300);

  // Filter projects whenever context projects or filters change
  useEffect(() => {
    searchAndFilterProjects();
  }, [projects, filters, searchTitle]); // React to context projects and filter changes

  // Remove this useEffect since we're now handling filtering in the main useEffect above

  const sortedProjects = [...filteredProjects].sort((a, b) => (a.priority || 999) - (b.priority || 999));

  // Helper functions for styling
  const getStatusColor = (status: string) => {
    const statusColors: Record<string, string> = {
      'Commercial Discussion Underway': 'bg-blue-100 text-blue-800',
      'Deployment Ongoing': 'bg-green-100 text-green-800',
      'Ideation to be done': 'bg-purple-100 text-purple-800',
      'Scope in discussion': 'bg-yellow-100 text-yellow-800',
      'POC to begin soon': 'bg-orange-100 text-orange-800',
      'POC ongoing': 'bg-teal-100 text-teal-800',
      'Product development ongoing': 'bg-indigo-100 text-indigo-800',
      'Startups evaluation by Innovex in progress': 'bg-pink-100 text-pink-800',
      'No Go-alterntive soultion found': 'bg-red-100 text-red-800',
      'No Go-BU b/w limited/ Not a priority': 'bg-red-100 text-red-800',
      'No Go-High cost': 'bg-red-100 text-red-800',
      'No Go - POC Not Successful': 'bg-red-100 text-red-800',
      'No Go - No fitment': 'bg-red-100 text-red-800',
      'No Go - No Budget with BU': 'bg-red-100 text-red-800',
      'On Hold - Awaiting Business Inputs': 'bg-gray-100 text-gray-800',
      'On Hold - BU awaiting leadership go-ahead': 'bg-gray-100 text-gray-800',
      'Scaled Deployment': 'bg-emerald-100 text-emerald-800',
    };
    return statusColors[status] || 'bg-gray-100 text-gray-800';
  };

  const getPriorityColor = (likelihood: string) => {
    switch (likelihood) {
      case 'High': return 'text-red-600';
      case 'Medium': return 'text-yellow-600';
      case 'Low': return 'text-blue-600';
      default: return 'text-gray-400';
    }
  };

  const getInitials = (name: string) => {
    if (!name) return 'AA';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const getAverageKPI = (project: Project) => {
    return Math.round(
      (project.kpis.operationalEfficiency + project.kpis.userExperience + project.kpis.complianceSafety) / 3
    );
  };

  return (
    <Layout>
      <div className="w-full h-screen flex flex-col bg-white">
        {/* Header */}
        <div className="flex-shrink-0 px-4 sm:px-6 lg:px-8 py-4 border-b border-gray-200 bg-white">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
  <ClipboardList className="w-8 h-10 text-gray-500" /> {/* icon */}
  Active Projects ({filteredProjects.length})
</h1>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search"
                  value={searchTitle}
                  onChange={(e) => setSearchTitle(e.target.value)}
                  className="pl-10 w-48 h-9 text-sm"
                />
              </div>
              {user?.role !== 'ed' && (
                <Button
                  onClick={() => navigate('/new-project')}
                  className="flex items-center h-8 px-3 text-xs bg-blue-600 text-white rounded-md shadow-sm hover:bg-blue-700 hover:shadow-md transition-all duration-200"
                >
                  <Plus className="w-4 h-4 mr-1" /> {/* slightly bigger icon */}
                  New Project
                </Button>
              )}
            </div>
          </div>
          <ProjectFilters filters={filters} onFiltersChange={setFilters} />
        </div>

        {/* Scrollable Table Content */}
        <div className="flex-1 overflow-y-auto hide-scrollbar bg-gray-50">
          <div className="px-4 sm:px-6 lg:px-8 py-4">
            {contextError ? (
              <div className="text-center py-12">
                <div className="text-red-500 text-lg mb-4">Error loading projects</div>
                <div className="text-gray-500 text-sm mb-4">{contextError}</div>
                <Button 
                  onClick={() => window.location.reload()}
                  variant="outline"
                >
                  Retry
                </Button>
              </div>
            ) : contextLoading ? (
              <div className="text-center py-12">
                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-gray-400" />
                <div className="text-gray-500 text-lg">Loading projects...</div>
                <div className="text-gray-400 text-sm mt-2">This may take a moment due to server cold start</div>
              </div>
            ) : localLoading ? (
              <div className="text-center py-12">
                <Loader2 className="w-6 h-6 animate-spin mx-auto mb-4 text-gray-400" />
                <div className="text-gray-500 text-lg">Filtering projects...</div>
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-500 text-lg">No projects match your current filters</div>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setFilters({ status: '', businessSegment: '', deploymentLikelihood: '', businessImpact: '', location: '' });
                    setSearchTitle('');
                  }}
                  className="mt-4"
                >
                  Clear Filters
                </Button>
              </div>
            ) : (
              <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider w-16">
                          
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Name
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Created by
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Created date
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Assigned to
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Stage
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Priority
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          KPI
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Location
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {sortedProjects.map((project, index) => {
                        const averageKPI = getAverageKPI(project);
                        return (
                          <tr 
                            key={project.id} 
                            className="hover:bg-gray-50 transition-colors cursor-pointer"
                            onClick={() => navigate(`/projects/${project.id}`)}
                          >
                            <td className="px-4 py-3 whitespace-nowrap">
                              <span className="text-sm font-medium text-gray-600">{index + 1}</span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="text-sm font-medium text-gray-900 max-w-xs truncate" title={project.name}>
                                {project.name}
                              </div>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-xs font-semibold text-blue-700 mr-2">
                                  {getInitials(project.owner)}
                                </div>
                                <span className="text-sm text-gray-700">{project.owner}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                              {new Date(project.commencementDate).toLocaleDateString('en-US', { 
                                month: '2-digit', 
                                day: '2-digit', 
                                year: 'numeric' 
                              })}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-xs font-semibold text-purple-700 mr-2">
                                  {getInitials(project.innovexSpoc)}
                                </div>
                                <span className="text-sm text-gray-700">{project.innovexSpoc}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <Badge className={`${getStatusColor(project.status)} text-xs px-2 py-1`}>
                                {project.status}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="flex items-center">
                                <Flag className={`w-4 h-4 mr-1 ${getPriorityColor(project.deploymentLikelihood)}`} />
                                <span className="text-sm text-gray-700">{project.deploymentLikelihood}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="text-sm font-semibold text-gray-900">{averageKPI}%</div>
                              </div>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <span className="text-sm text-gray-600">{project.location}</span>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate(`/projects/${project.id}`);
                                }}
                                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                              >
                                <Eye className="w-4 h-4 mr-1" />
                                View
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {/* Pagination */}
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
                    <Button variant="outline" size="sm" disabled>
                      &lt;&lt;
                    </Button>
                    <Button variant="outline" size="sm" disabled>
                      &gt;&gt;
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </Layout>
  );
};

export default Projects;
