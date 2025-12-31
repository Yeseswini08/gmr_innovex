import * as React from 'react';
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Layout from './Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Search, 
  Plus,
  Image as ImageIcon,
  Eye,
  Calendar, Users
} from 'lucide-react';
import { toast } from 'sonner';

// Ensure API URL is properly formatted
const getApiUrl = () => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl) {
    // Remove trailing slash and ensure it ends with /api
    const cleanUrl = envUrl.replace(/\/$/, '');
    return cleanUrl.endsWith('/api') ? cleanUrl : `${cleanUrl}/api`;
  }
  return 'http://localhost:8000/api';
};

const API_URL = getApiUrl();

interface Engagement {
  id: string;
  title: string;
  engagementType: 'external' | 'internal';
  location: string;
  date: string;
  description: string;
  participants?: string;
  internalType?: string;
  photos: string[];
  videos: string[];
  createdBy: string;
  createdAt: string;
}

const Engagements = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [engagements, setEngagements] = useState<Engagement[]>([]);
  const [filteredEngagements, setFilteredEngagements] = useState<Engagement[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Initialize filters from URL parameters
  const [engagementType, setEngagementType] = useState<'external' | 'internal' | 'all'>(
    (searchParams.get('engagementType') as 'external' | 'internal' | 'all') || 'all'
  );
  const [locationFilter, setLocationFilter] = useState<string>(
    searchParams.get('location') || 'all'
  );

  // Fetch engagements from API
  useEffect(() => {
    const fetchEngagements = async () => {
      try {
        setLoading(true);
        const url = engagementType !== 'all' 
          ? `${API_URL}/engagements?engagement_type=${engagementType}`
          : `${API_URL}/engagements`;
        
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error('Failed to fetch engagements');
        }
        
        const data = await response.json();
        setEngagements(data);
        setFilteredEngagements(data);
      } catch (error) {
        console.error('Error fetching engagements:', error);
        toast.error('Failed to load engagements');
      } finally {
        setLoading(false);
      }
    };

    fetchEngagements();
  }, [engagementType]);

  // Update filters when URL parameters change
  useEffect(() => {
    const urlEngagementType = searchParams.get('engagementType');
    const urlLocation = searchParams.get('location');
    
    if (urlEngagementType && (urlEngagementType === 'external' || urlEngagementType === 'internal' || urlEngagementType === 'all')) {
      setEngagementType(urlEngagementType);
    }
    if (urlLocation) {
      setLocationFilter(urlLocation);
    }
  }, [searchParams]);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (engagementType !== 'all') params.set('engagementType', engagementType);
    if (locationFilter && locationFilter !== 'all') params.set('location', locationFilter);
    
    const newUrl = params.toString() ? `?${params.toString()}` : window.location.pathname;
    const currentUrl = window.location.search ? `?${window.location.search}` : window.location.pathname;
    
    if (newUrl !== currentUrl) {
      window.history.replaceState({}, '', newUrl);
      navigate(window.location.pathname + (params.toString() ? `?${params.toString()}` : ''), { replace: true });
    }
  }, [engagementType, locationFilter, navigate]);

  // Filter engagements based on search and location
  useEffect(() => {
    let filtered = engagements;

    // Apply location filter
    if (locationFilter && locationFilter !== 'all') {
      filtered = filtered.filter(engagement => engagement.location === locationFilter);
    }

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(engagement =>
        engagement.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        engagement.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        engagement.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        engagement.participants?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        engagement.internalType?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredEngagements(filtered);
  }, [engagements, searchTerm, locationFilter]);



  // Format date for display (e.g., "DEC 20", "NOV 21")
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      const month = date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
      const day = date.getDate();
      return `${month} ${day}`;
    } catch {
      return 'N/A';
    }
  };

  // Get short code from engagement ID (last 6 characters)
  const getEngagementCode = (id: string) => {
    return id.slice(-6).toUpperCase();
  };

  return (
    <Layout>
      <div className="w-full h-screen flex flex-col bg-white">
        {/* Header */}
        <div className="flex-shrink-0 px-4 sm:px-6 lg:px-8 py-4 border-b border-gray-200 bg-white">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
  <Users className="w-8 h-10 text-blue-500 animate-pulse" /> {/* colored & animated icon */}
  Engagements ({filteredEngagements.length})
</h1>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-48 h-9 text-sm"
                />
              </div>
              <Select value={engagementType} onValueChange={(value: 'external' | 'internal' | 'all') => setEngagementType(value)}>
                <SelectTrigger className="w-36 h-9 text-xs border-gray-300">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="external">External</SelectItem>
                  <SelectItem value="internal">Internal</SelectItem>
                </SelectContent>
              </Select>
              <Select value={locationFilter} onValueChange={setLocationFilter}>
                <SelectTrigger className="w-36 h-9 text-xs border-gray-300">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Locations</SelectItem>
                  <SelectItem value="Hyderabad">Hyderabad</SelectItem>
                  <SelectItem value="Delhi">Delhi</SelectItem>
                  <SelectItem value="Energy">Energy</SelectItem>
                </SelectContent>
              </Select>
              {user?.role !== 'ed' && (
                <Button 
                  className="bg-blue-600 hover:bg-blue-700 h-9 text-sm"
                  onClick={() => navigate('/new-engagement')}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  New Engagement
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto hide-scrollbar bg-gray-50">
          <div className="px-4 sm:px-6 lg:px-8 py-6">
            {loading ? (
              <div className="text-center py-12">
                <div className="text-gray-500 text-lg">Loading engagements...</div>
              </div>
            ) : filteredEngagements.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-500 text-lg">
                  {searchTerm ? 'No engagements match your search' : 'No engagements found'}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredEngagements.map((engagement) => (
                  <div
                    key={engagement.id}
                    className="relative bg-white rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer group"
                    onClick={() => navigate(`/engagements/${engagement.id}`)}
                  >
                    {/* Date Tag - Top Left */}
                    <div className="absolute top-3 left-3 z-10 bg-blue-600 text-white px-3 py-1 rounded-md text-xs font-semibold shadow-lg">
                      {formatDate(engagement.date)}
                    </div>

                    {/* Image Section */}
                    <div className="relative h-64 w-full overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
                      {engagement.photos && engagement.photos.length > 0 ? (
                        <>
                          <img
                            src={engagement.photos[0]}
                            alt={engagement.title || 'Engagement'}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                            }}
                          />
                          {engagement.photos.length > 1 && (
                            <div className="absolute top-3 right-3 bg-black/60 text-white px-2 py-1 rounded text-xs flex items-center gap-1 backdrop-blur-sm">
                              <ImageIcon className="w-3 h-3" />
                              <span>{engagement.photos.length}</span>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <div className="text-center">
                            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-2" />
                            <p className="text-xs text-gray-400">No Image</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Content Section - Bottom Overlay */}
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/60 to-transparent p-4">
                      <div className="text-white mb-3">
                        <h3 className="text-lg font-semibold line-clamp-2">
                          {engagement.title || 'Engagement'}
                        </h3>
                      </div>
                      
                      {/* View Button - Bottom Right */}
                      <div className="flex justify-end">
                        <Button
                          size="sm"
                          className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-1.5"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/engagements/${engagement.id}`);
                          }}
                        >
                          <Eye className="w-3 h-3 mr-1" />
                          View
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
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

export default Engagements;
