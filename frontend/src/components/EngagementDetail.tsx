import * as React from 'react';
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Layout from './Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import RichTextEditor from './RichTextEditor';
import { 
  ArrowLeft, 
  Calendar, 
  MapPin, 
  Users, 
  Image as ImageIcon,
  Video,
  User,
  X,
  ChevronLeft,
  ChevronRight,
  Play,
  Maximize2,
  Edit,
  Trash2,
  AlertTriangle,
  Check,
  Plus
} from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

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

interface ProgressUpdate {
  id: string;
  author: string;
  date: string;
  update: string;
}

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
  progressUpdates?: ProgressUpdate[];
  createdBy: string;
  createdAt: string;
}

const EngagementDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [engagement, setEngagement] = useState<Engagement | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [updateText, setUpdateText] = useState('');
  const [submittingUpdate, setSubmittingUpdate] = useState(false);
  const [editingUpdateId, setEditingUpdateId] = useState<string | null>(null);
  const [editingUpdateText, setEditingUpdateText] = useState('');
  const [savingUpdate, setSavingUpdate] = useState(false);
  const [showAllImages, setShowAllImages] = useState(false);
  const IMAGES_PER_ROW = 3; // Show 3 images initially

  // Fetch engagement data
  useEffect(() => {
    const fetchEngagement = async () => {
      if (!id) {
        toast.error('Invalid engagement ID');
        navigate('/engagements');
        return;
      }

      try {
        setLoading(true);
        const response = await fetch(`${API_URL}/engagements/${id}`);
        
        if (!response.ok) {
          if (response.status === 404) {
            toast.error('Engagement not found');
            navigate('/engagements');
            return;
          }
          throw new Error('Failed to fetch engagement');
        }
        
        const data = await response.json();
        setEngagement(data);
      } catch (error) {
        console.error('Error fetching engagement:', error);
        toast.error('Failed to load engagement details');
        navigate('/engagements');
      } finally {
        setLoading(false);
      }
    };

    fetchEngagement();
  }, [id, navigate]);

  // Keyboard navigation for lightbox - must be before conditional returns
  useEffect(() => {
    if (!lightboxOpen || !engagement?.photos) return;
    
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) => (prev === 0 ? engagement.photos.length - 1 : prev - 1));
      }
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === engagement.photos.length - 1 ? 0 : prev + 1));
      }
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      }
    };
    
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [lightboxOpen, engagement?.photos]);

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  const navigateToImage = (direction: 'prev' | 'next') => {
    if (!engagement?.photos) return;
    if (direction === 'prev') {
      setLightboxIndex((prev) => (prev === 0 ? engagement.photos.length - 1 : prev - 1));
    } else {
      setLightboxIndex((prev) => (prev === engagement.photos.length - 1 ? 0 : prev + 1));
    }
  };

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const handleDeleteEngagement = async () => {
    if (!id) return;

    try {
      setDeleting(true);
      const response = await fetch(`${API_URL}/engagements/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete engagement');
      }

      toast.success('Engagement deleted successfully');
      navigate('/engagements');
    } catch (error) {
      console.error('Error deleting engagement:', error);
      toast.error('Failed to delete engagement');
    } finally {
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const handleAddProgressUpdate = async () => {
    if (!updateText.trim() || !user || !engagement || !id) return;

    try {
      setSubmittingUpdate(true);
      // Create a new progress update object
      const newUpdate = {
        id: Date.now().toString(),
        author: user.name || user.email || 'Anonymous',
        date: new Date().toISOString(),
        update: updateText.trim()
      };

      // Update the engagement with the new progress update
      const updatedProgressUpdates = [...(engagement.progressUpdates || []), newUpdate];
      
      // Construct engagement data without the 'id' field
      const { id: _, ...engagementData } = engagement;
      
      const response = await fetch(`${API_URL}/engagements/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...engagementData,
          progressUpdates: updatedProgressUpdates
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }));
        console.error('API Error:', errorData);
        throw new Error(errorData.detail || 'Failed to add progress update');
      }

      const updatedEngagement = await response.json();
      setEngagement(updatedEngagement);
      setUpdateText('');
      setShowUpdateForm(false);
      toast.success('Progress update added successfully');
    } catch (err) {
      console.error('Error adding progress update:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to add progress update';
      toast.error(errorMessage);
    } finally {
      setSubmittingUpdate(false);
    }
  };

  const handleCancelUpdate = () => {
    setUpdateText('');
    setShowUpdateForm(false);
  };

  const handleStartEditUpdate = (updateId: string, currentText: string) => {
    setEditingUpdateId(updateId);
    setEditingUpdateText(currentText);
  };

  const handleCancelEditUpdate = () => {
    setEditingUpdateId(null);
    setEditingUpdateText('');
  };

  const handleSaveUpdate = async (updateId: string) => {
    if (!editingUpdateText.trim() || !engagement || !id) return;

    try {
      setSavingUpdate(true);
      
      // Update the specific progress update in the array
      const updatedProgressUpdates = (engagement.progressUpdates || []).map(update =>
        update.id === updateId
          ? { ...update, update: editingUpdateText.trim() }
          : update
      );

      // Optimistically update the local state first
      setEngagement({
        ...engagement,
        progressUpdates: updatedProgressUpdates
      });

      // Update in backend
      const { id: _, ...engagementData } = engagement;
      const response = await fetch(`${API_URL}/engagements/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...engagementData,
          progressUpdates: updatedProgressUpdates
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update progress update');
      }

      setEditingUpdateId(null);
      setEditingUpdateText('');
      toast.success('Progress update updated successfully');
    } catch (err) {
      console.error('Error updating progress update:', err);
      toast.error('Failed to update progress update');
      
      // Revert optimistic update on error
      if (engagement && id) {
        const response = await fetch(`${API_URL}/engagements/${id}`);
        if (response.ok) {
          const refreshedEngagement = await response.json();
          setEngagement(refreshedEngagement);
        }
      }
    } finally {
      setSavingUpdate(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg">Loading engagement details...</div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!engagement) {
    return (
      <Layout>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg">Engagement not found</div>
            <Button 
              variant="outline" 
              onClick={() => navigate('/engagements')}
              className="mt-4"
            >
              Back to Engagements
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        {/* Back Button and Actions */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <div className="flex justify-between items-center mb-4">
            <Button 
              variant="ghost" 
              onClick={() => navigate('/engagements')}
              className="hover:bg-white"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Engagements
            </Button>
            
            {user?.role !== 'ed' && engagement && (
              <div className="flex space-x-2">
                <Button 
                  onClick={() => navigate(`/edit-engagement/${id}`)}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Engagement
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Engagement
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Hero Section with First Image */}
        {engagement.photos && engagement.photos.length > 0 && (
          <div className="relative w-full h-[500px] overflow-hidden bg-gradient-to-br from-gray-900 to-gray-800">
            <img
              src={engagement.photos[0]}
              alt={engagement.title}
              className="w-full h-full object-cover opacity-80"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"></div>
            <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
              <div className="max-w-7xl mx-auto">
                <div className="flex items-center gap-3 mb-4">
                  <Badge className={engagement.engagementType === 'external' ? 'bg-green-500 text-white' : 'bg-purple-500 text-white'}>
                    {engagement.engagementType === 'external' ? 'External' : 'Internal'}
                  </Badge>
                  {engagement.internalType && (
                    <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                      {engagement.internalType}
                    </Badge>
                  )}
                </div>
                <h1 className="text-4xl md:text-5xl font-bold mb-4 drop-shadow-lg">
                  {engagement.title || 'Engagement Details'}
                </h1>
                <div className="flex flex-wrap items-center gap-6 text-white/90">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    <span>{engagement.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    <span>{formatDate(engagement.date)}</span>
                  </div>
                  {engagement.participants && (
                    <div className="flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      <span>{engagement.participants}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Engagement Info Cards - Modern Grid */}
          {(!engagement.photos || engagement.photos.length === 0) && (
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <Badge className={engagement.engagementType === 'external' ? 'bg-green-100 text-green-800' : 'bg-purple-100 text-purple-800'}>
                  {engagement.engagementType === 'external' ? 'External' : 'Internal'}
                </Badge>
                {engagement.internalType && (
                  <Badge variant="outline">{engagement.internalType}</Badge>
                )}
              </div>
              <h1 className="text-4xl font-bold text-gray-900 mb-6">
                {engagement.title || 'Engagement Details'}
              </h1>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card className="bg-white shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <MapPin className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Location</div>
                    <div className="font-semibold text-gray-900">{engagement.location}</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-green-100 rounded-lg">
                    <Calendar className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Date</div>
                    <div className="font-semibold text-gray-900">{formatDate(engagement.date)}</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {engagement.participants && (
              <Card className="bg-white shadow-md hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-purple-100 rounded-lg">
                      <Users className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <div className="text-sm text-gray-500">Participants</div>
                      <div className="font-semibold text-gray-900">{engagement.participants}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card className="bg-white shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-orange-100 rounded-lg">
                    <User className="w-6 h-6 text-orange-600" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Created By</div>
                    <div className="font-semibold text-gray-900">{engagement.createdBy}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Description */}
          {engagement.description && (
            <Card className="mb-8 bg-white shadow-md">
              <CardHeader>
                <CardTitle className="text-xl">Description</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-gray-700 prose prose-sm max-w-none leading-relaxed" dangerouslySetInnerHTML={{ __html: engagement.description || '' }} />
              </CardContent>
            </Card>
          )}

          {/* Progress Updates - Moved below Description */}
          <Card className="mb-8 bg-white shadow-md">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-xl">Progress Updates</CardTitle>
                {user?.role !== 'ed' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowUpdateForm(true)}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Update
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {showUpdateForm && (
                <div className="mb-6 p-4 bg-gray-50 rounded-lg border">
                  <RichTextEditor
                    value={updateText}
                    onChange={(value) => setUpdateText(value)}
                    placeholder="Enter progress update..."
                    minHeight="100px"
                    className="mb-3"
                  />
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCancelUpdate}
                      disabled={submittingUpdate}
                    >
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleAddProgressUpdate}
                      disabled={submittingUpdate || !updateText.trim()}
                    >
                      {submittingUpdate ? 'Adding...' : 'Add Update'}
                    </Button>
                  </div>
                </div>
              )}

              {!engagement.progressUpdates || engagement.progressUpdates.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No progress updates yet</p>
              ) : (
                <div className="space-y-4">
                  {[...engagement.progressUpdates]
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map((update) => (
                      <div key={update.id} className="border-l-4 border-blue-500 pl-4 py-2">
                        {editingUpdateId === update.id ? (
                          <div className="space-y-2">
                            <RichTextEditor
                              value={editingUpdateText}
                              onChange={(value) => setEditingUpdateText(value)}
                              placeholder="Enter update text..."
                              minHeight="80px"
                            />
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={handleCancelEditUpdate}
                                disabled={savingUpdate}
                              >
                                <X className="h-4 w-4 mr-1" />
                                Cancel
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => handleSaveUpdate(update.id)}
                                disabled={savingUpdate || !editingUpdateText.trim()}
                              >
                                <Check className="h-4 w-4 mr-1" />
                                {savingUpdate ? 'Saving...' : 'Save'}
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex justify-between items-start gap-4">
                            <div className="text-gray-700 flex-1 prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: update.update || '' }} />
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-gray-500 whitespace-nowrap">
                                {new Date(update.date).toLocaleDateString()} {new Date(update.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                              {user?.role !== 'ed' && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleStartEditUpdate(update.id, update.update)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Photos Gallery - Masonry Style */}
          {engagement.photos && engagement.photos.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <ImageIcon className="w-6 h-6 text-blue-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    Photo Gallery ({engagement.photos.length})
                  </h2>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(showAllImages ? engagement.photos : engagement.photos.slice(0, IMAGES_PER_ROW)).map((photo, displayIndex) => {
                  // Calculate the actual index in the full array for lightbox navigation
                  const actualIndex = showAllImages ? displayIndex : displayIndex;
                  return (
                    <div
                      key={displayIndex}
                      className="group relative aspect-square rounded-xl overflow-hidden bg-gray-100 shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:scale-[1.02]"
                      onClick={() => openLightbox(actualIndex)}
                    >
                      <img
                        src={photo}
                        alt={`Photo ${displayIndex + 1}`}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                        loading={displayIndex < IMAGES_PER_ROW ? "eager" : "lazy"}
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                        }}
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <Maximize2 className="w-8 h-8 text-white drop-shadow-lg" />
                        </div>
                      </div>
                      {displayIndex === 0 && (
                        <div className="absolute top-2 left-2 bg-blue-500 text-white px-2 py-1 rounded text-xs font-semibold">
                          Featured
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {!showAllImages && engagement.photos.length > IMAGES_PER_ROW && (
                <div className="flex justify-center mt-6">
                  <Button
                    variant="outline"
                    onClick={() => setShowAllImages(true)}
                    className="px-6"
                  >
                    See All {engagement.photos.length} Photos
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Videos Section - Modern Grid */}
          {engagement.videos && engagement.videos.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-red-100 rounded-lg">
                  <Video className="w-6 h-6 text-red-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Videos ({engagement.videos.length})
                </h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {engagement.videos.map((video, index) => (
                  <Card key={index} className="bg-white shadow-md hover:shadow-xl transition-shadow overflow-hidden">
                    <div className="relative aspect-video bg-gray-900 rounded-t-lg overflow-hidden">
                      <video
                        src={video}
                        controls
                        className="w-full h-full"
                        onError={(e) => {
                          const target = e.target as HTMLVideoElement;
                          target.style.display = 'none';
                        }}
                      >
                        Your browser does not support the video tag.
                      </video>
                      <div className="absolute top-3 right-3 bg-black/50 text-white px-2 py-1 rounded text-xs flex items-center gap-1">
                        <Play className="w-3 h-3" />
                        <span>Video {index + 1}</span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Lightbox Modal for Images */}
        {lightboxOpen && engagement.photos && (
          <div 
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
            onClick={() => setLightboxOpen(false)}
          >
            <button
              onClick={() => setLightboxOpen(false)}
              className="absolute top-4 right-4 text-white hover:text-gray-300 z-10 p-2"
            >
              <X className="w-8 h-8" />
            </button>
            
            {engagement.photos.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    navigateToImage('prev');
                  }}
                  className="absolute left-4 text-white hover:text-gray-300 z-10 p-3 bg-black/50 rounded-full hover:bg-black/70 transition-colors"
                >
                  <ChevronLeft className="w-8 h-8" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    navigateToImage('next');
                  }}
                  className="absolute right-4 text-white hover:text-gray-300 z-10 p-3 bg-black/50 rounded-full hover:bg-black/70 transition-colors"
                >
                  <ChevronRight className="w-8 h-8" />
                </button>
              </>
            )}

            <div 
              className="max-w-7xl max-h-[90vh] flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={engagement.photos[lightboxIndex]}
                alt={`Photo ${lightboxIndex + 1}`}
                className="max-w-full max-h-[90vh] object-contain rounded-lg"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                }}
              />
            </div>

            {engagement.photos.length > 1 && (
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-white text-sm bg-black/50 px-4 py-2 rounded-full">
                {lightboxIndex + 1} / {engagement.photos.length}
              </div>
            )}
          </div>
        )}

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <div className="flex items-center gap-2 text-red-600">
                <AlertTriangle className="w-5 h-5" />
                <AlertDialogTitle>Delete Engagement</AlertDialogTitle>
              </div>
              <AlertDialogDescription>
                Are you sure you want to delete this engagement? This action cannot be undone and will also delete all associated photos and videos.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteEngagement}
                disabled={deleting}
                className="bg-red-600 hover:bg-red-700"
              >
                {deleting ? 'Deleting...' : 'Delete Engagement'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Layout>
  );
};

export default EngagementDetail;

