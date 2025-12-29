import * as React from 'react';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Layout from './Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import RichTextEditor from './RichTextEditor';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Save, ImagePlus, Video, X } from 'lucide-react';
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

interface FileWithPreview {
  file: File;
  preview: string;
}

const EditEngagement = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    engagementType: 'external' as 'external' | 'internal',
    location: '' as 'Hyderabad' | 'Delhi' | 'Energy' | '',
    date: '',
    description: '',
    participants: '',
    internalType: '' as 'Startup pitching' | 'Ideation workshop' | 'Demo days' | 'Delegates visit' | 'APOC visit' | '',
    photos: [] as FileWithPreview[],
    videos: [] as FileWithPreview[],
    existingPhotos: [] as string[],
    existingVideos: [] as string[],
    createdBy: '',
    createdAt: '',
  });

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
        
        const data: Engagement = await response.json();
        
        // Format date for input (YYYY-MM-DD)
        const dateValue = data.date ? new Date(data.date).toISOString().split('T')[0] : '';
        
        setFormData({
          title: data.title || '',
          engagementType: data.engagementType || 'external',
          location: (data.location as 'Hyderabad' | 'Delhi' | 'Energy') || '',
          date: dateValue,
          description: data.description || '',
          participants: data.participants || '',
          internalType: (data.internalType as 'Startup pitching' | 'Ideation workshop' | 'Demo days' | 'Delegates visit' | 'APOC visit') || '',
          photos: [],
          videos: [],
          existingPhotos: data.photos || [],
          existingVideos: data.videos || [],
          createdBy: data.createdBy || '',
          createdAt: data.createdAt || '',
        });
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

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    
    const files = Array.from(e.target.files || []) as File[];

    // Create preview URLs for each file and store them locally
    const filesWithPreview: FileWithPreview[] = files.map((file: File) => ({
      file,
      preview: URL.createObjectURL(file)
    }));
    
    setFormData(prev => ({
      ...prev,
      photos: [...prev.photos, ...filesWithPreview]
    }));
    
    toast.success(`${files.length} photo(s) added (will upload when engagement is saved)`);
    
    // Reset input so same file can be selected again
    e.target.value = '';
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    
    const files = Array.from(e.target.files || []) as File[];

    // Create preview URLs for each file and store them locally
    const filesWithPreview: FileWithPreview[] = files.map((file: File) => ({
      file,
      preview: URL.createObjectURL(file)
    }));
    
    setFormData(prev => ({
      ...prev,
      videos: [...prev.videos, ...filesWithPreview]
    }));
    
    toast.success(`${files.length} video(s) added (will upload when engagement is saved)`);
    
    // Reset input so same file can be selected again
    e.target.value = '';
  };

  const handleRemovePhoto = (index: number, isExisting: boolean = false) => {
    if (isExisting) {
      setFormData(prev => ({
        ...prev,
        existingPhotos: prev.existingPhotos.filter((_, i) => i !== index)
      }));
    } else {
      setFormData(prev => {
        const photoToRemove = prev.photos[index];
        // Clean up object URL to prevent memory leaks
        if (photoToRemove?.preview) {
          URL.revokeObjectURL(photoToRemove.preview);
        }
        return {
          ...prev,
          photos: prev.photos.filter((_, i) => i !== index)
        };
      });
    }
  };

  const handleRemoveVideo = (index: number, isExisting: boolean = false) => {
    if (isExisting) {
      setFormData(prev => ({
        ...prev,
        existingVideos: prev.existingVideos.filter((_, i) => i !== index)
      }));
    } else {
      setFormData(prev => {
        const videoToRemove = prev.videos[index];
        // Clean up object URL to prevent memory leaks
        if (videoToRemove?.preview) {
          URL.revokeObjectURL(videoToRemove.preview);
        }
        return {
          ...prev,
          videos: prev.videos.filter((_, i) => i !== index)
        };
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.date || !formData.location) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (formData.engagementType === 'internal' && !formData.internalType) {
      toast.error('Please select an internal engagement type');
      return;
    }

    try {
      setSubmitting(true);
      
      // Upload new photos to S3 first
      const newPhotoUrls: string[] = [];
      for (const photoWithPreview of formData.photos) {
        const uploadFormData = new FormData();
        uploadFormData.append('file', photoWithPreview.file);
        uploadFormData.append('engagement_title', formData.title);
        
        const uploadResponse = await fetch(`${API_URL}/engagements/upload/photo`, {
          method: 'POST',
          body: uploadFormData,
        });
        
        if (!uploadResponse.ok) {
          let errorMessage = 'Failed to upload photo';
          try {
            const errorData = await uploadResponse.json();
            errorMessage = errorData.detail || errorData.message || errorMessage;
          } catch (parseError) {
            errorMessage = uploadResponse.statusText || errorMessage;
          }
          throw new Error(errorMessage);
        }
        
        const uploadData = await uploadResponse.json();
        newPhotoUrls.push(uploadData.url);
      }
      
      // Upload new videos to S3
      const newVideoUrls: string[] = [];
      for (const videoWithPreview of formData.videos) {
        const uploadFormData = new FormData();
        uploadFormData.append('file', videoWithPreview.file);
        
        const uploadResponse = await fetch(`${API_URL}/engagements/upload/video`, {
          method: 'POST',
          body: uploadFormData,
        });
        
        if (!uploadResponse.ok) {
          let errorMessage = 'Failed to upload video';
          try {
            const errorData = await uploadResponse.json();
            errorMessage = errorData.detail || errorData.message || errorMessage;
          } catch (parseError) {
            errorMessage = uploadResponse.statusText || errorMessage;
          }
          throw new Error(errorMessage);
        }
        
        const uploadData = await uploadResponse.json();
        newVideoUrls.push(uploadData.url);
      }
      
      // Merge existing and new photos/videos
      const allPhotoUrls = [...formData.existingPhotos, ...newPhotoUrls];
      const allVideoUrls = [...formData.existingVideos, ...newVideoUrls];
      
      // Update engagement data with S3 URLs
      // Preserve original createdBy and createdAt when updating
      const engagementData: any = {
        title: formData.title,
        engagementType: formData.engagementType,
        location: formData.location,
        date: formData.date,
        description: formData.description || '',
        participants: formData.participants || '',
        internalType: formData.engagementType === 'internal' ? formData.internalType : undefined,
        photos: allPhotoUrls,
        videos: allVideoUrls,
        createdBy: formData.createdBy || user?.name || user?.email || 'Anonymous',
        createdAt: formData.createdAt || new Date().toISOString(),
      };
      
      // Update engagement in MongoDB
      const response = await fetch(`${API_URL}/engagements/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(engagementData),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update engagement');
      }
      
      // Clean up preview URLs
      formData.photos.forEach(photo => URL.revokeObjectURL(photo.preview));
      formData.videos.forEach(video => URL.revokeObjectURL(video.preview));
      
      toast.success('Engagement updated successfully');
      navigate(`/engagements/${id}`);
    } catch (error) {
      console.error('Error updating engagement:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to update engagement';
      toast.error(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg">Loading engagement details...</div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={() => navigate(`/engagements/${id}`)}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Engagement
          </Button>
          
          <h1 className="text-3xl font-bold text-gray-900">Edit Engagement</h1>
          <p className="text-gray-600 mt-1">Update engagement details</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
            {/* Engagement Type */}
            <Card>
              <CardHeader>
                <CardTitle>Engagement Type</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      handleInputChange('engagementType', 'external');
                      // Clear internalType when switching to external
                      if (formData.engagementType === 'internal') {
                        handleInputChange('internalType', '');
                      }
                    }}
                    className={`p-6 rounded-lg border-2 transition-all ${
                      formData.engagementType === 'external'
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="text-center">
                      <div className="text-xl font-semibold text-gray-700 mb-1">External</div>
                      <div className="text-sm text-gray-500">Client engagement</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleInputChange('engagementType', 'internal');
                      // Reset internalType when switching to internal
                      if (formData.engagementType !== 'internal') {
                        handleInputChange('internalType', '');
                      }
                    }}
                    className={`p-6 rounded-lg border-2 transition-all ${
                      formData.engagementType === 'internal'
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="text-center">
                      <div className="text-xl font-semibold text-gray-700 mb-1">Internal</div>
                      <div className="text-sm text-gray-500">Team engagement</div>
                    </div>
                  </button>
                </div>
              </CardContent>
            </Card>

            {/* Date and Description */}
            <Card>
              <CardHeader>
                <CardTitle>Engagement Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    type="text"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder="Enter engagement title"
                    required
                    className="mt-1"
                  />
                </div>

                {formData.engagementType === 'internal' && (
                  <div>
                    <Label htmlFor="internalType">Internal Engagement Type *</Label>
                    <Select 
                      value={formData.internalType} 
                      onValueChange={(value) => handleInputChange('internalType', value)}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select internal engagement type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Startup pitching">Startup pitching</SelectItem>
                        <SelectItem value="Ideation workshop">Ideation workshop</SelectItem>
                        <SelectItem value="Demo days">Demo day</SelectItem>
                        <SelectItem value="Delegates visit">Delegates visit</SelectItem>
                        <SelectItem value="APOC visit">APOC visit</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div>
                  <Label htmlFor="location">Location *</Label>
                  <Select 
                    value={formData.location} 
                    onValueChange={(value) => handleInputChange('location', value)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select location" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Hyderabad">Hyderabad</SelectItem>
                      <SelectItem value="Delhi">Delhi</SelectItem>
                      <SelectItem value="Energy">Energy</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="date">Date of Engagement *</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => handleInputChange('date', e.target.value)}
                    required
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <RichTextEditor
                    value={formData.description}
                    onChange={(value) => handleInputChange('description', value)}
                    placeholder="Enter engagement description"
                    className="mt-1"
                    minHeight="100px"
                  />
                </div>

                <div>
                  <Label htmlFor="participants">Participants</Label>
                  <Input
                    id="participants"
                    type="text"
                    value={formData.participants}
                    onChange={(e) => handleInputChange('participants', e.target.value)}
                    placeholder="Enter participant names or count"
                    className="mt-1"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Photos */}
            <Card>
              <CardHeader>
                <CardTitle>Photos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUpload}
                    className="hidden"
                    id="photo-upload"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById('photo-upload')?.click()}
                    className="w-full"
                  >
                    <ImagePlus className="w-4 h-4 mr-2" />
                    Add New Photos
                  </Button>
                </div>
                
                {/* Existing Photos */}
                {formData.existingPhotos.length > 0 && (
                  <div>
                    <Label className="text-sm text-gray-600 mb-2 block">Existing Photos</Label>
                    <div className="grid grid-cols-3 gap-4">
                      {formData.existingPhotos.map((photoUrl, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={photoUrl}
                            alt={`Existing photo ${index + 1}`}
                            className="w-full h-48 object-cover rounded-lg"
                          />
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => handleRemovePhoto(index, true)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* New Photos */}
                {formData.photos.length > 0 && (
                  <div>
                    <Label className="text-sm text-gray-600 mb-2 block">New Photos (to be uploaded)</Label>
                    <div className="grid grid-cols-3 gap-4">
                      {formData.photos.map((photoWithPreview, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={photoWithPreview.preview}
                            alt={`New photo ${index + 1}`}
                            className="w-full h-48 object-cover rounded-lg"
                          />
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => handleRemovePhoto(index, false)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Videos */}
            <Card>
              <CardHeader>
                <CardTitle>Videos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="relative">
                  <input
                    type="file"
                    accept="video/*"
                    multiple
                    onChange={handleVideoUpload}
                    className="hidden"
                    id="video-upload"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById('video-upload')?.click()}
                    className="w-full"
                  >
                    <Video className="w-4 h-4 mr-2" />
                    Add New Videos
                  </Button>
                </div>
                
                {/* Existing Videos */}
                {formData.existingVideos.length > 0 && (
                  <div>
                    <Label className="text-sm text-gray-600 mb-2 block">Existing Videos</Label>
                    <div className="grid grid-cols-2 gap-4">
                      {formData.existingVideos.map((videoUrl, index) => (
                        <div key={index} className="relative group">
                          <video
                            src={videoUrl}
                            className="w-full h-48 object-cover rounded-lg"
                            controls
                          />
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => handleRemoveVideo(index, true)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* New Videos */}
                {formData.videos.length > 0 && (
                  <div>
                    <Label className="text-sm text-gray-600 mb-2 block">New Videos (to be uploaded)</Label>
                    <div className="grid grid-cols-2 gap-4">
                      {formData.videos.map((videoWithPreview, index) => (
                        <div key={index} className="relative group">
                          <video
                            src={videoWithPreview.preview}
                            className="w-full h-48 object-cover rounded-lg"
                            controls
                          />
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => handleRemoveVideo(index, false)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => navigate(`/engagements/${id}`)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="bg-blue-600 hover:bg-blue-700"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Update Engagement
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default EditEngagement;

