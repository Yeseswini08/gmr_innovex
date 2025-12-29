import * as React from 'react';
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProjects, Project } from '../contexts/ProjectContext';
import { useAuth } from '../contexts/AuthContext';
import Layout from './Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import RichTextEditor from './RichTextEditor';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Calendar, User, Download, Edit, Check, X, ExternalLink, ImagePlus, Trash2, Save, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const API_URL = import.meta.env.VITE_API_URL || 'https://projects-2-4rox.onrender.com/api';

const ProjectDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getProject, deleteProject, updateProject } = useProjects();
  const { user } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [updateText, setUpdateText] = useState('');
  const [submittingUpdate, setSubmittingUpdate] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [deletingPhoto, setDeletingPhoto] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [deletingFile, setDeletingFile] = useState(false);
  const [showKpiEditForm, setShowKpiEditForm] = useState(false);
  const [editingKpis, setEditingKpis] = useState({
    operationalEfficiency: 50,
    userExperience: 50,
    complianceSafety: 50,
  });
  const [editingCustomKpis, setEditingCustomKpis] = useState<Array<{name: string, value: number}>>([]);
  const [newCustomKpiName, setNewCustomKpiName] = useState('');
  const [newCustomKpiValue, setNewCustomKpiValue] = useState(50);
  const [submittingKpis, setSubmittingKpis] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editingUpdateId, setEditingUpdateId] = useState<string | null>(null);
  const [editingUpdateText, setEditingUpdateText] = useState('');
  const [savingUpdate, setSavingUpdate] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  if (!e.target.files) return;
  setSelectedFiles(Array.from(e.target.files));
};

  const handleDeletePhoto = async (indexToDelete: number) => {
    if (!project || deletingPhoto) return;

    try {
      setDeletingPhoto(true);
      const updatedPhotos = project.photos.filter((_, index) => index !== indexToDelete);

      const response = await fetch(`${API_URL}/projects/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...project,
          photos: updatedPhotos
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to delete photo');
      }

      const updatedProject = await response.json();
      setProject(updatedProject);
      toast.success("Photo deleted successfully");
    } catch (err) {
      console.error('Error deleting photo:', err);
      toast.error("Failed to delete photo");
    } finally {
      setDeletingPhoto(false);
    }
  };
  const handleDeleteFile = async (indexToDelete: number) => {
    if (!project || deletingFile) return;

    try {
      setDeletingFile(true);
      const updatedFiles = (project.files || []).filter((_, index) => index !== indexToDelete);

      const response = await fetch(`${API_URL}/projects/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...project,
          files: updatedFiles
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to delete file');
      }

      const updatedProject = await response.json();
      setProject(updatedProject);
      toast.success("File deleted successfully");
    } catch (err) {
      console.error('Error deleting file:', err);
      toast.error("Failed to delete file");
    } finally {
      setDeletingFile(false);
    }
  };

  const handleDownloadFile = (file: { name: string; type: string; data: string }) => {
    const link = document.createElement('a');
    link.href = file.data;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !project) return;
    
    
    // Check if adding new photos would exceed the limit
    const currentPhotos = project.photos || [];
    const newPhotoCount = e.target.files.length;
    if (currentPhotos.length + newPhotoCount > 2) {
      toast.error(`You can only have 2 photos total. You currently have ${currentPhotos.length} photo${currentPhotos.length === 1 ? '' : 's'}`);
      return;
    }

    try {
      setUploadingPhotos(true);
      const photoPromises = Array.from(e.target.files).map(file => {
        return new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          // `file` is a `File` but TypeScript may infer unknown; assert as Blob
          reader.readAsDataURL(file as Blob);
        });
      });

      const base64Photos = await Promise.all(photoPromises);
      const updatedPhotos = [...currentPhotos, ...base64Photos];

      const response = await fetch(`${API_URL}/projects/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...project,
          photos: updatedPhotos
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
  console.error('PUT Error:', errorText);
        throw new Error('Failed to upload photos');
      }
      const updatedProject = await response.json();
      console.log('Updated Project from Backend:', updatedProject);
console.log('Files in Updated Project:', updatedProject.files);
      setProject(updatedProject);
      toast.success("Photos uploaded successfully");
    } catch (err) {
      console.error('Error uploading photos:', err);
      toast.error("Failed to upload photos");
    } finally {
      setUploadingPhotos(false);
    }
  };
const handleFileUpload = async () => {
  if (!project || !project.id || selectedFiles.length === 0) {
    console.error("Upload aborted: Missing project, ID, or files");
    return;
  }

  console.log("Starting file upload for project ID:", id);
  console.log("Selected files:", selectedFiles.map(f => f.name));

  try {
    setUploadingFiles(true);

    const filesData = await Promise.all(
      selectedFiles.map(async (file) => {
        console.log(`Uploading ${file.name} to S3...`);
        const formData = new FormData();
        formData.append("file", file);
        
        const uploadRes = await fetch(`${API_URL}/upload/file`, {
          method: "POST",
          body: formData,
        });
        
        if (!uploadRes.ok) {
          const errorText = await uploadRes.text();
          console.error(`S3 upload failed for ${file.name}: ${uploadRes.status} - ${errorText}`);
          throw new Error(`Failed to upload ${file.name} to S3: ${errorText}`);
        }
        
        const { name, type, data: url } = await uploadRes.json();
        console.log(`S3 upload successful for ${file.name}: ${url}`);
        return { name, type, data: url };
      })
    );

    console.log("All files uploaded to S3, updating project...");

    const updatedFiles = [...(project.files || []), ...filesData];
    const payload = { ...project, files: updatedFiles };

    const res = await fetch(`${API_URL}/projects/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      if (res.status === 404) {
        toast.error("Project not found. Please refresh the page.");
      } else {
        toast.error(`Failed to update project: ${errorData.detail || "Unknown error"}`);
      }
      throw new Error("Failed to update project");
    }

    const updatedProject = await res.json();
    setProject(updatedProject);
    setSelectedFiles([]);
    toast.success("Files uploaded successfully");
  } catch (error) {
    console.error("File upload error:", error);
    toast.error(`Upload failed: ${error.message}`);
  } finally {
    setUploadingFiles(false);
  }
};

  useEffect(() => {
    const fetchProject = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const projectData = await getProject(id);
        if (projectData) {
          setProject(projectData);
        } else {
          setError('Project not found');
        }
      } catch (err) {
        setError('Failed to load project');
        console.error('Error loading project:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [id, getProject]);

  if (loading) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Loading project details...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !project) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Project Not Found</h1>
            <p className="text-gray-600 mb-4">{error || 'The requested project could not be found.'}</p>
            <Button onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'POC Planning': return 'bg-yellow-100 text-yellow-800';
      case 'POC Execution': return 'bg-blue-100 text-blue-800';
      case 'Review & Feedback': return 'bg-purple-100 text-purple-800';
      case 'Alpha/Beta Deployment': return 'bg-orange-100 text-orange-800';
      case 'Final GA Decision': return 'bg-green-100 text-green-800';
      case 'On Hold': return 'bg-gray-100 text-gray-800';
      case 'Completed': return 'bg-emerald-100 text-emerald-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleDownloadReport = async () => {
    try {
      toast.info("Generating PDF report...");
      
      // Create a new PDF document
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const margin = 20;
      let currentY = margin;
      
      // Helper function to check if there's enough space for a section
      const hasEnoughSpace = (neededSpace: number) => {
        // Add a small buffer to account for section spacing
        const buffer = 15;
        return (currentY + neededSpace + buffer) <= pdf.internal.pageSize.getHeight() - margin;
      };

      // Helper function to add section title with space check
      const addSectionTitle = (title: string, y: number, minSpaceNeeded: number) => {
        // Check if we're too close to the bottom of the page
        const remainingSpace = pdf.internal.pageSize.getHeight() - y - margin;
        if (remainingSpace < minSpaceNeeded || remainingSpace < 40) { // 40mm minimum space threshold
          pdf.addPage();
          y = margin;
        }
        pdf.setFillColor(242, 242, 242);
        pdf.rect(margin, y - 5, pageWidth - (margin * 2), 10, 'F');
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(14);
        pdf.setTextColor(51, 51, 51);
        pdf.text(title, margin, y);
        return y + 15;
      };

      // Helper function to add text with proper wrapping and space check
      const addText = (text: string, y: number, fontSize: number = 11) => {
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(fontSize);
        pdf.setTextColor(68, 68, 68);
        const lines = pdf.splitTextToSize(text, pageWidth - (margin * 2));
        const textHeight = lines.length * (fontSize * 0.352933);
        
        // Check if text will fit on current page
        if (y + textHeight + 10 > pdf.internal.pageSize.getHeight() - margin) {
          pdf.addPage();
          y = margin;
        }
        
        pdf.text(lines, margin, y);
        return y + textHeight + 8;
      };

      // Helper function to optimize page breaks
      const optimizePageBreak = (currentY: number, neededSpace: number, title: string) => {
        const pageHeight = pdf.internal.pageSize.getHeight();
        const remainingSpace = pageHeight - currentY - margin;
        
        // If less than 20% of page height is left, start new page
        if (remainingSpace < pageHeight * 0.2 || remainingSpace < neededSpace) {
          pdf.addPage();
          return margin;
        }
        return currentY;
      };

      // Add title and date
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(24);
      pdf.setTextColor(41, 41, 41);
      pdf.text(project.name, margin, currentY);
      currentY += 12;

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(11);
      pdf.setTextColor(128, 128, 128);
      pdf.text(`Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`, margin, currentY);
      currentY += 20;

      // Project Overview Section
      currentY = addSectionTitle("Project Overview", currentY, 100);
      const overviewItems = [
        { label: "Business Unit SPOC", value: project.owner },
        { label: "Innovex SPOC", value: project.innovexSpoc },
        { label: "Start Date", value: new Date(project.commencementDate).toLocaleDateString() },
        { label: "Status", value: project.status },
        { label: "Business Segment", value: project.businessSegment },
        { label: "Location", value: project.location },
        { label: "Duration", value: `${project.duration} days` },
        { label: "Deployment Likelihood", value: project.deploymentLikelihood }
      ];

      overviewItems.forEach(item => {
        pdf.setFont('helvetica', 'bold');
        pdf.text(`${item.label}:`, margin, currentY);
        pdf.setFont('helvetica', 'normal');
        pdf.text(item.value, margin + 60, currentY);
        currentY += 8;
      });
      currentY += 10;

      // Project Description
      currentY = optimizePageBreak(currentY, 60, "Project Description");
      currentY = addSectionTitle("Project Description", currentY, 60);
      currentY = addText(project.description, currentY);
      currentY += 10;

      // Project Objective
      currentY = optimizePageBreak(currentY, 60, "Project Objective");
      currentY = addSectionTitle("Project Objective", currentY, 60);
      currentY = addText(project.objective, currentY);
      currentY += 10;

      // Startup Information Section
      currentY = optimizePageBreak(currentY, 120, "Startup Information");
      currentY = addSectionTitle("Startup Information", currentY, 120);
      
      const startupDetails = [
        { label: "Name", value: project.startupName },
        { label: "Location", value: project.startupLocation },
        { label: "Stage", value: project.startupStage },
        { label: "Funding Raised", value: project.fundingRaised },
        { label: "Website", value: project.startupWebsite }
      ];

      startupDetails.forEach(detail => {
        if (detail.value) {
          pdf.setFont('helvetica', 'bold');
          pdf.text(`${detail.label}:`, margin, currentY);
          pdf.setFont('helvetica', 'normal');
          pdf.text(detail.value, margin + 40, currentY);
          currentY += 8;
        }
      });
      currentY += 5;

      // Startup Description
      if (project.startupDescription) {
        pdf.setFont('helvetica', 'bold');
        pdf.text("About the Startup:", margin, currentY);
        currentY += 8;
        currentY = addText(project.startupDescription, currentY);
      }

      // Incubation Details
      if (project.incubationDetails) {
        currentY += 5;
        pdf.setFont('helvetica', 'bold');
        pdf.text("Incubation Details:", margin, currentY);
        currentY += 8;
        currentY = addText(project.incubationDetails, currentY);
      }
      currentY += 10;

      // Founder Information
      if (project.founderName || project.founderEmail || project.founderPhone) {
        const founderInfoHeight = 60; // Estimated height needed for founder info
        if (hasEnoughSpace(founderInfoHeight)) {
          currentY = addSectionTitle("Founder Information", currentY, founderInfoHeight);
        } else {
          pdf.addPage();
          currentY = margin;
          currentY = addSectionTitle("Founder Information", currentY, founderInfoHeight);
        }
        
        const founderDetails = [
          { label: "Name", value: project.founderName },
          { label: "Email", value: project.founderEmail },
          { label: "Phone", value: project.founderPhone }
        ];

        founderDetails.forEach(detail => {
          if (detail.value) {
            pdf.setFont('helvetica', 'bold');
            pdf.text(`${detail.label}:`, margin, currentY);
            pdf.setFont('helvetica', 'normal');
            pdf.text(detail.value, margin + 40, currentY);
            currentY += 8;
          }
        });
        currentY += 10;
      }

      // KPI Performance Section
      const kpiSectionHeight = 100 + (project.customKpis?.length || 0) * 15;
      currentY = optimizePageBreak(currentY, kpiSectionHeight, "KPI Performance");
      currentY = addSectionTitle("KPI Performance", currentY, kpiSectionHeight);
      
      // Helper function to draw progress bar
      const drawProgressBar = (y: number, value: number) => {
        const barWidth = 100;
        const barHeight = 5;
        const startX = margin + 70;
        
        // Draw background
        pdf.setFillColor(230, 230, 230);
        pdf.rect(startX, y - 4, barWidth, barHeight, 'F');
        
        // Draw progress
        pdf.setFillColor(66, 135, 245);
        pdf.rect(startX, y - 4, (value / 100) * barWidth, barHeight, 'F');
        
        // Add percentage text
        pdf.text(`${value}%`, startX + barWidth + 5, y);
      };

      // Default KPIs
      const kpis = [
        { label: "Operational Efficiency", value: project.kpis.operationalEfficiency },
        { label: "User Experience", value: project.kpis.userExperience },
        { label: "Compliance & Safety", value: project.kpis.complianceSafety }
      ];

      kpis.forEach(kpi => {
        pdf.setFont('helvetica', 'bold');
        pdf.text(kpi.label, margin, currentY);
        drawProgressBar(currentY, kpi.value);
        currentY += 15;
      });

      // Custom KPIs
      if (project.customKpis && project.customKpis.length > 0) {
        currentY += 5;
        pdf.setFont('helvetica', 'bold');
        // Add minimum space needed for the "Custom KPIs" title and at least one KPI
        currentY = addSectionTitle("Custom KPIs", currentY, 25);
        currentY += 10;

        project.customKpis.forEach(kpi => {
          pdf.setFont('helvetica', 'normal');
          pdf.text(kpi.name, margin, currentY);
          drawProgressBar(currentY, kpi.value);
          currentY += 15;
        });
      }
      currentY += 10;

      // Scalability Assessment
      if (!hasEnoughSpace(80)) {
        pdf.addPage();
        currentY = margin;
      }
      currentY = addSectionTitle("Scalability Assessment", currentY, 80);
      
      const scalabilityScores = [
        { label: "Technical", value: project.scalabilityScore.technical },
        { label: "Operational", value: project.scalabilityScore.operational },
        { label: "Integration", value: project.scalabilityScore.integration }
      ];

      scalabilityScores.forEach(score => {
        if (!hasEnoughSpace(15)) {
          pdf.addPage();
          currentY = margin;
        }
        
        pdf.setFont('helvetica', 'bold');
        pdf.text(score.label, margin, currentY);
        pdf.setFont('helvetica', 'normal');
        
        let color;
        switch(score.value.toLowerCase()) {
          case 'high':
            color = [39, 174, 96];
            break;
          case 'medium':
            color = [241, 196, 15];
            break;
          default:
            color = [231, 76, 60];
        }
        
        pdf.setTextColor(color[0], color[1], color[2]);
        pdf.text(score.value, margin + 40, currentY);
        pdf.setTextColor(68, 68, 68);
        currentY += 10;
      });
      currentY += 10;

      // Progress Updates
      if (project.progressUpdates.length > 0) {
        const estimatedUpdateHeight = 60; // Base height for section title and first update
        currentY = optimizePageBreak(currentY, estimatedUpdateHeight, "Progress Updates");
        currentY = addSectionTitle("Progress Updates", currentY, estimatedUpdateHeight);
        
        project.progressUpdates
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          .forEach((update) => {
            const updateLines = pdf.splitTextToSize(update.update, pageWidth - (margin * 2));
            const updateHeight = (updateLines.length * 6) + 18; // Height needed for this update
            
            currentY = optimizePageBreak(currentY, updateHeight, "");
            
            const date = new Date(update.date).toLocaleDateString();
            pdf.setFont('helvetica', 'bold');
            pdf.text(date, margin, currentY);
            currentY += 8;
            
            pdf.setFont('helvetica', 'normal');
            pdf.text(updateLines, margin, currentY);
            currentY += (updateLines.length * 6) + 10;
          });
      }

      // Project Photos
      if (project.photos && project.photos.length > 0) {
        pdf.addPage();
        currentY = margin;
        // Add minimum space needed for the "Project Photos" title and one photo
        currentY = addSectionTitle("Project Photos", currentY, 200);
        currentY += 5;

        for (const photo of project.photos) {
          try {
            const img = new Image();
            img.src = photo;
            await new Promise((resolve, reject) => {
              img.onload = resolve;
              img.onerror = reject;
            });

            const imgWidth = 170;
            const imgHeight = (img.height * imgWidth) / img.width;

            if (currentY + imgHeight > pdf.internal.pageSize.getHeight() - margin) {
              pdf.addPage();
              currentY = margin;
            }

            // Add a white background and border
            pdf.setFillColor(255, 255, 255);
            pdf.setDrawColor(200, 200, 200);
            pdf.rect(margin - 2, currentY - 2, imgWidth + 4, imgHeight + 4, 'FD');

            pdf.addImage(photo, 'JPEG', margin, currentY, imgWidth, imgHeight);
            currentY += imgHeight + 15;
          } catch (error) {
            console.error('Error adding image to PDF:', error);
          }
        }
      }

      // Add page numbers
      const pageCount = (pdf as any).internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        pdf.setPage(i);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(10);
        pdf.setTextColor(128, 128, 128);
        pdf.text(`Page ${i} of ${pageCount}`, pageWidth - margin - 20, pdf.internal.pageSize.getHeight() - 10);
      }

      // Save the PDF
      const fileName = `${project.name.replace(/[^a-zA-Z0-9]/g, '_')}_Report_${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);
      toast.success("PDF report downloaded successfully!");
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error("Failed to generate PDF report");
    }
  };

  const handleAddProgressUpdate = async () => {
    if (!updateText.trim() || !user || !project) return;

    try {
      setSubmittingUpdate(true);
      // Create a new progress update object
      const newUpdate = {
        id: Date.now().toString(), // Using timestamp as a simple unique ID
        author: user.name || user.email || 'Anonymous',
        date: new Date().toISOString(),
        update: updateText.trim()
      };

      // Update the project with the new progress update
      const response = await fetch(`${API_URL}/projects/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...project,
          progressUpdates: [...(project.progressUpdates || []), newUpdate]
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to add progress update');
      }

      const updatedProject = await response.json();
      setProject(updatedProject);
      setUpdateText('');
      setShowUpdateForm(false);
    } catch (err) {
      console.error('Error adding progress update:', err);
      alert('Failed to add progress update. Please try again.');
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
    if (!editingUpdateText.trim() || !project || !id) return;

    try {
      setSavingUpdate(true);
      
      // Update the specific progress update in the array
      const updatedProgressUpdates = (project.progressUpdates || []).map(update =>
        update.id === updateId
          ? { ...update, update: editingUpdateText.trim() }
          : update
      );

      // Optimistically update the local state first for immediate UI feedback
      setProject({
        ...project,
        progressUpdates: updatedProgressUpdates
      });

      // Create project data without the 'id' field for the update
      const projectData: Omit<Project, 'id'> = {
  name: project.name,
  objective: project.objective || '',
  owner: project.owner,
  innovexSpoc: project.innovexSpoc,
  status: project.status,
  businessSegment: project.businessSegment,
  commencementDate: project.commencementDate,
  completionDate: project.completionDate,
  duration: project.duration,
  inOut: project.inOut || 'Inside out',
  deploymentLikelihood: project.deploymentLikelihood,
  businessImpact: project.businessImpact,
  scalabilityScore: project.scalabilityScore || {
    technical: 'Medium',
    operational: 'Medium',
    integration: 'Medium',
  },
  kpis: project.kpis,
  nextSteps: project.nextSteps || '',
  startupName: project.startupName,
  startupDescription: project.startupDescription || '',
  startupWebsite: project.startupWebsite || '',
  startupLocation: project.startupLocation || '',
  startupStage: project.startupStage || '',
  fundingRaised: project.fundingRaised || '',
  incubationDetails: project.incubationDetails || '',
  founderName: project.founderName || '',
  founderEmail: project.founderEmail || '',
  founderPhone: project.founderPhone || '',
  photos: project.photos || [],
  files: project.files || [],  // Add this line
  progressUpdates: updatedProgressUpdates,
  priority: project.priority,
  customKpis: project.customKpis || [],
  location: project.location,
  techDescription: project.techDescription || '',
  strategicSelection: project.strategicSelection || '',
  businessImpactDescription: project.businessImpactDescription || '',
  techTypes: project.techTypes || [],
};      
      // Update in backend (no need to refetch entire project)
      await updateProject(id, projectData);
      
      setEditingUpdateId(null);
      setEditingUpdateText('');
      toast.success('Progress update updated successfully');
    } catch (err) {
      console.error('Error updating progress update:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to update progress update';
      toast.error(errorMessage);
      
      // Revert optimistic update on error by refetching
      if (project && id) {
        const refreshedProject = await getProject(id);
        if (refreshedProject) {
          setProject(refreshedProject);
        }
      }
    } finally {
      setSavingUpdate(false);
    }
  };

  const handleOpenKpiEdit = () => {
    setEditingKpis({
      operationalEfficiency: project.kpis.operationalEfficiency,
      userExperience: project.kpis.userExperience,
      complianceSafety: project.kpis.complianceSafety,
    });
    setEditingCustomKpis(project.customKpis || []);
    setShowKpiEditForm(true);
  };

  const handleCancelKpiEdit = () => {
    setShowKpiEditForm(false);
    setNewCustomKpiName('');
    setNewCustomKpiValue(50);
  };

  const handleAddCustomKpi = () => {
    if (newCustomKpiName.trim() && newCustomKpiValue >= 0 && newCustomKpiValue <= 100) {
      setEditingCustomKpis([...editingCustomKpis, { name: newCustomKpiName.trim(), value: newCustomKpiValue }]);
      setNewCustomKpiName('');
      setNewCustomKpiValue(50);
    }
  };

  const handleRemoveCustomKpi = (index: number) => {
    setEditingCustomKpis(editingCustomKpis.filter((_, i) => i !== index));
  };

  const handleSaveKpis = async () => {
    if (!project) return;

    try {
      setSubmittingKpis(true);
      const response = await fetch(`${API_URL}/projects/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...project,
          kpis: editingKpis,
          customKpis: editingCustomKpis
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update KPIs');
      }

      const updatedProject = await response.json();
      setProject(updatedProject);
      setShowKpiEditForm(false);
      toast.success("KPIs updated successfully");
    } catch (err) {
      console.error('Error updating KPIs:', err);
      toast.error("Failed to update KPIs");
    } finally {
      setSubmittingKpis(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/projects')}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{project.name}</h1>
              <div className="flex items-center space-x-4 text-gray-600">
                <div className="flex items-center space-x-1">
                  <User className="w-4 h-4" />
                  <span>BU SPOC: {project.owner}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <User className="w-4 h-4" />
                  <span>Innovex SPOC: {project.innovexSpoc}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4" />
                  <span>Started {new Date(project.commencementDate).toLocaleDateString()}</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-4 text-gray-600 mt-2">
                <div className="flex items-center space-x-1">
                  <span className="font-medium">Startup:</span>
                  <span>{project.startupName}</span>
                </div>
              </div>
            </div>
            
            <div className="flex space-x-2">
              <Button variant="outline" onClick={handleDownloadReport}>
                <Download className="w-4 h-4 mr-2" />
                Download Report
              </Button>
              {user?.role !== 'ed' && (
                <div className="flex space-x-2">
                  <Button onClick={() => navigate(`/edit-project/${id}`)}>
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Project
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => setShowDeleteConfirm(true)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Project
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Project Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Project Overview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Status:</span>
                  <Badge className={getStatusColor(project.status)}>
                    {project.status}
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="font-medium">Business Segment:</span>
                  <Badge variant="outline">{project.businessSegment}</Badge>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="font-medium">Deployment Likelihood:</span>
                  <Badge className={
                    project.deploymentLikelihood === 'High' ? 'bg-green-100 text-green-800' :
                    project.deploymentLikelihood === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }>
                    {project.deploymentLikelihood}
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="font-medium">Business Impact:</span>
                  <span className="text-gray-600">{project.businessImpact}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="font-medium">Location:</span>
                  <span className="text-gray-600">{project.location}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="font-medium">Duration:</span>
                  <span className="text-gray-600">{project.duration} days</span>
                </div>
              </CardContent>
            </Card>

            {/* Project Photos */}
            {project.photos && project.photos.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Project Photos</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    {project.photos.map((photo, index) => (
                      <div key={index} className="relative aspect-video group">
                        <img
                          src={photo}
                          alt={`Project photo ${index + 1}`}
                          className="rounded-lg object-cover w-full h-full"
                        />
                        {user?.role !== 'ed' && (
                          <Button
                            variant="destructive"
                            size="icon"
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => handleDeletePhoto(index)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
            {project.files && project.files.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Project Files</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {project.files.map((file: { name: string; type: string; data: string }, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                      <div className="flex items-center space-x-3">
                        <div className="text-sm font-medium text-gray-900">{file.name}</div>
                        <Badge variant="outline" className="text-xs">{file.type}</Badge>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDownloadFile(file)}
                        >
                          <Download className="w-4 h-4 mr-1" />
                          Download
                        </Button>
                        {user?.role !== 'ed' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteFile(index)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
            

            {/* Project Description and Objective */}
            <Card>
              <CardHeader>
                <CardTitle>Project Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Objective</h4>
                  <div className="text-gray-700 prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: project.objective || '' }} />
                </div>
              </CardContent>
            </Card>

            {/* Project Description Section */}
            {(project.techDescription || project.strategicSelection || project.businessImpactDescription || (project.techTypes && project.techTypes.length > 0)) && (
              <Card>
                <CardHeader>
                  <CardTitle>Project Description</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {project.techTypes && project.techTypes.length > 0 && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Technology Type</h4>
                      <div className="flex flex-wrap gap-2">
                        {project.techTypes.map((techType, index) => (
                          <Badge key={index} variant="secondary" className="px-3 py-1">
                            {techType}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {project.techDescription && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Tech Description & Key Features</h4>
                      <div className="text-gray-700 prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: project.techDescription || '' }} />
                    </div>
                  )}

                  {project.strategicSelection && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Strategic Selection</h4>
                      <div className="text-gray-700 prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: project.strategicSelection || '' }} />
                    </div>
                  )}

                  {project.businessImpactDescription && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Business Impact</h4>
                      <div className="text-gray-700 prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: project.businessImpactDescription || '' }} />
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Startup Details */}
            <Card>
              <CardHeader>
                <CardTitle>Startup Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Startup Name</h4>
                  <p className="text-gray-700">{project.startupName}</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">About the Startup</h4>
                  <div className="text-gray-700 prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: project.startupDescription || '' }} />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {project.startupLocation && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Location</h4>
                      <p className="text-gray-700">{project.startupLocation}</p>
                    </div>
                  )}
                  
                  {project.startupStage && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Stage</h4>
                      <p className="text-gray-700">{project.startupStage}</p>
                    </div>
                  )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {project.fundingRaised && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Funding Raised</h4>
                      <p className="text-gray-700">{project.fundingRaised}</p>
                    </div>
                  )}
                  
                  {project.startupWebsite && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Website</h4>
                      <a 
                        href={project.startupWebsite} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        {project.startupWebsite}
                        <ExternalLink className="w-4 h-4 ml-1" />
                      </a>
                    </div>
                  )}
                </div>
                
                {project.incubationDetails && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Incubation Details</h4>
                    <div className="text-gray-700 prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: project.incubationDetails || '' }} />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Founder Information */}
            {(project.founderName || project.founderEmail || project.founderPhone) && (
              <Card>
                <CardHeader>
                  <CardTitle>Founder Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {project.founderName && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Founder Name</h4>
                      <p className="text-gray-700">{project.founderName}</p>
                    </div>
                  )}
                  
                  {project.founderEmail && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Founder Email</h4>
                      <a 
                        href={`mailto:${project.founderEmail}`}
                        className="text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        {project.founderEmail}
                      </a>
                    </div>
                  )}
                  
                  {project.founderPhone && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Founder Phone</h4>
                      <a 
                        href={`tel:${project.founderPhone}`}
                        className="text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        {project.founderPhone}
                      </a>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* KPI Performance */}
            <Card>
              <CardHeader>
                <CardTitle>KPI Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium">Operational Efficiency</span>
                    <span className="text-sm font-semibold">{project.kpis.operationalEfficiency}%</span>
                  </div>
                  <Progress value={project.kpis.operationalEfficiency} className="h-2" />
                </div>
                
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium">User Experience</span>
                    <span className="text-sm font-semibold">{project.kpis.userExperience}%</span>
                  </div>
                  <Progress value={project.kpis.userExperience} className="h-2" />
                </div>
                
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium">Compliance & Safety</span>
                    <span className="text-sm font-semibold">{project.kpis.complianceSafety}%</span>
                  </div>
                  <Progress value={project.kpis.complianceSafety} className="h-2" />
                </div>

                {/* Custom KPIs */}
                {project.customKpis && project.customKpis.length > 0 && (
                  <>
                    <div className="border-t pt-4">
                      <h4 className="font-medium text-gray-900 mb-4">Additional KPIs</h4>
                      <div className="space-y-4">
                        {project.customKpis.map((kpi, index) => (
                          <div key={index}>
                            <div className="flex justify-between items-center mb-2">
                              <span className="font-medium">{kpi.name}</span>
                              <span className="text-sm font-semibold">{kpi.value}%</span>
                            </div>
                            <Progress value={kpi.value} className="h-2" />
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Progress Updates */}
            <Card>
              <CardHeader>
                <CardTitle>Progress Updates</CardTitle>
              </CardHeader>
              <CardContent>
                {project.progressUpdates.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No progress updates yet</p>
                ) : (
                  <div className="space-y-4">
                    {[...project.progressUpdates]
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
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Scalability Scores */}
            <Card>
              <CardHeader>
                <CardTitle>Scalability Assessment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Technical</span>
                  <Badge className={
                    project.scalabilityScore.technical === 'High' ? 'bg-green-100 text-green-800' :
                    project.scalabilityScore.technical === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }>
                    {project.scalabilityScore.technical}
                  </Badge>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Operational</span>
                  <Badge className={
                    project.scalabilityScore.operational === 'High' ? 'bg-green-100 text-green-800' :
                    project.scalabilityScore.operational === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }>
                    {project.scalabilityScore.operational}
                  </Badge>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Integration</span>
                  <Badge className={
                    project.scalabilityScore.integration === 'High' ? 'bg-green-100 text-green-800' :
                    project.scalabilityScore.integration === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }>
                    {project.scalabilityScore.integration}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Priority Ranking */}
            {project.priority && (
              <Card>
                <CardHeader>
                  <CardTitle>Priority Ranking</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600">#{project.priority}</div>
                    <p className="text-sm text-gray-600 mt-1">out of all projects</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Quick Actions */}
            {user?.role !== 'ed' && (
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {!showUpdateForm ? (
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => setShowUpdateForm(true)}
                    >
                      Add Progress Update
                    </Button>
                  ) : (
                    <div className="space-y-2">
                      <RichTextEditor
                        value={updateText}
                        onChange={(value) => setUpdateText(value)}
                        placeholder="Enter your progress update..."
                        minHeight="80px"
                      />
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          onClick={handleAddProgressUpdate}
                          disabled={!updateText.trim() || submittingUpdate}
                          className="flex items-center"
                        >
                          <Check className="w-4 h-4 mr-1" />
                          {submittingUpdate ? 'Saving...' : 'Submit'}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handleCancelUpdate}
                          disabled={submittingUpdate}
                        >
                          <X className="w-4 h-4 mr-1" />
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={async () => {
                      if (!project) return;
                      
                      try {
                        // Sanitize project name for folder name
                        const sanitizedProjectName = project.name
                          .replace(/[^a-zA-Z0-9\s-_]/g, '')
                          .replace(/\s+/g, '_')
                          .trim();
                        
                        // Create SharePoint folder via backend
                        const response = await fetch(`${API_URL}/sharepoint/create-folder`, {
                          method: 'POST',
                          headers: {
                            'Content-Type': 'application/json',
                          },
                          body: JSON.stringify({
                            folderName: sanitizedProjectName,
                            projectName: project.name
                          }),
                        });
                        
                        if (response.ok) {
                          const data = await response.json();
                          // Open SharePoint with the folder path
                          if (data.folderUrl) {
                            window.open(data.folderUrl, '_blank');
                            toast.success('SharePoint folder opened');
                          } else {
                            // Fallback to base SharePoint URL with folder name as parameter
                            const baseUrl = 'https://gmrgroup.sharepoint.com/:f:/s/Innovation/Erw3u6EZcbRAqlyVidvEkyMByVUW1bl84XJ4FULzDcFRyQ?e=TfOo9E';
                            window.open(`${baseUrl}&folderName=${encodeURIComponent(sanitizedProjectName)}`, '_blank');
                            toast.info(`Please create a folder named "${project.name}" in SharePoint`);
                          }
                        } else {
                          // If folder creation fails, open SharePoint with instructions
                          const baseUrl = 'https://gmrgroup.sharepoint.com/:f:/s/Innovation/Erw3u6EZcbRAqlyVidvEkyMByVUW1bl84XJ4FULzDcFRyQ?e=TfOo9E';
                          window.open(baseUrl, '_blank');
                          toast.info(`Please create a folder named "${project.name}" in SharePoint`);
                        }
                      } catch (error) {
                        console.error('Error creating SharePoint folder:', error);
                        // Fallback: open SharePoint directly
                        window.open('https://gmrgroup.sharepoint.com/:f:/s/Innovation/Erw3u6EZcbRAqlyVidvEkyMByVUW1bl84XJ4FULzDcFRyQ?e=TfOo9E', '_blank');
                        toast.info(`Please create a folder named "${project.name}" in SharePoint`);
                      }
                    }}
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Upload Media
                  </Button>

                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handlePhotoUpload}
                      className="hidden"
                      id="photo-upload"
                      disabled={uploadingPhotos || (project.photos?.length || 0) >= 2}
                    />
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => document.getElementById('photo-upload')?.click()}
                      disabled={uploadingPhotos || (project.photos?.length || 0) >= 2}
                    >
                      <ImagePlus className="w-4 h-4 mr-2" />
                      {uploadingPhotos ? 'Uploading...' : 'Add Photos'}
                    </Button>
                  </div>
                  <input
  type="file"
  multiple
      onChange={handleFileChange}
  id="fileUpload"
  className="hidden"
  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip,.rar,.json,.xml"
/>
{/* Selected Files Preview */}
{selectedFiles.length > 0 && (
  <Card>
    <CardHeader>
      <CardTitle>Selected Files</CardTitle>
    </CardHeader>
    <CardContent className="space-y-2">
      {selectedFiles.map((file, index) => (
        <div key={index} className="flex justify-between p-3 border rounded-md">
          <span>{file.name}</span>
          <Trash2
            className="w-4 h-4 text-red-500 cursor-pointer"
            onClick={() =>
              setSelectedFiles(prev => prev.filter((_, i) => i !== index))
            }
          />
        </div>
      ))}
      <Button onClick={handleFileUpload}>Upload</Button>
    </CardContent>
  </Card>
)}

<Button
  variant="outline"
  className="w-full justify-start"
  onClick={() => document.getElementById("fileUpload").click()}
>
  Upload Files
</Button>
{project?.files?.length > 0 && (
      <div style={{ marginTop: "20px" }}>
        <h3>Uploaded Files</h3>

        {project.files.map((file: any, index: number) => (
          <div
            key={index}
            style={{ display: "flex", gap: "10px" }}
          >
            <span>{file.name}</span>
            <a href={file.data} target="_blank" rel="noreferrer">
              View
            </a>
          </div>
        ))}
      </div>
    )}

                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={handleOpenKpiEdit}
                  >
                    Update KPIs
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Delete Confirmation Dialog */}
            {showDeleteConfirm && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-lg max-w-md w-full p-6">
                  <div className="flex items-center mb-4 text-red-600">
                    <AlertTriangle className="w-6 h-6 mr-2" />
                    <h3 className="text-lg font-semibold">Delete Project</h3>
                  </div>
                  <p className="text-gray-600 mb-6">
                    Are you sure you want to delete this project? This action cannot be undone.
                  </p>
                  <div className="flex justify-end space-x-3">
                    <Button
                      variant="outline"
                      onClick={() => setShowDeleteConfirm(false)}
                      disabled={deleting}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={async () => {
                        try {
                          setDeleting(true);
                          await deleteProject(id!);
                          toast.success("Project deleted successfully");
                          navigate('/dashboard');
                        } catch (error) {
                          console.error('Error deleting project:', error);
                          toast.error("Failed to delete project");
                          setDeleting(false);
                          setShowDeleteConfirm(false);
                        }
                      }}
                      disabled={deleting}
                    >
                      {deleting ? 'Deleting...' : 'Delete Project'}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* KPI Edit Modal */}
        {showKpiEditForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Update KPIs</h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCancelKpiEdit}
                    disabled={submittingKpis}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>

                <div className="space-y-6">
                  {/* Default KPIs */}
                  <div>
                    <h3 className="font-medium text-gray-900 mb-4">Default KPIs</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="edit-operationalEfficiency">Operational Efficiency (%)</Label>
                        <Input
                          id="edit-operationalEfficiency"
                          type="number"
                          value={editingKpis.operationalEfficiency}
                          onChange={(e) => setEditingKpis(prev => ({
                            ...prev,
                            operationalEfficiency: parseInt(e.target.value) || 0
                          }))}
                          min="0"
                          max="100"
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="edit-userExperience">User Experience (%)</Label>
                        <Input
                          id="edit-userExperience"
                          type="number"
                          value={editingKpis.userExperience}
                          onChange={(e) => setEditingKpis(prev => ({
                            ...prev,
                            userExperience: parseInt(e.target.value) || 0
                          }))}
                          min="0"
                          max="100"
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="edit-complianceSafety">Compliance & Safety (%)</Label>
                        <Input
                          id="edit-complianceSafety"
                          type="number"
                          value={editingKpis.complianceSafety}
                          onChange={(e) => setEditingKpis(prev => ({
                            ...prev,
                            complianceSafety: parseInt(e.target.value) || 0
                          }))}
                          min="0"
                          max="100"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Custom KPIs */}
                  <div>
                    <h3 className="font-medium text-gray-900 mb-4">Custom KPIs</h3>
                    
                    {/* Add New Custom KPI */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div>
                        <Label htmlFor="new-custom-kpi-name">KPI Name</Label>
                        <Input
                          id="new-custom-kpi-name"
                          value={newCustomKpiName}
                          onChange={(e) => setNewCustomKpiName(e.target.value)}
                          placeholder="e.g., Cost Savings"
                        />
                      </div>
                      <div>
                        <Label htmlFor="new-custom-kpi-value">Target Value (%)</Label>
                        <Input
                          id="new-custom-kpi-value"
                          type="number"
                          value={newCustomKpiValue}
                          onChange={(e) => setNewCustomKpiValue(parseInt(e.target.value) || 0)}
                          min="0"
                          max="100"
                        />
                      </div>
                      <div className="flex items-end">
                        <Button
                          type="button"
                          onClick={handleAddCustomKpi}
                          disabled={!newCustomKpiName.trim()}
                          className="w-full"
                        >
                          Add KPI
                        </Button>
                      </div>
                    </div>

                    {/* Display Existing Custom KPIs */}
                    {editingCustomKpis.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="font-medium text-gray-700">Current Custom KPIs:</h4>
                        {editingCustomKpis.map((kpi, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                            <div className="flex items-center space-x-4">
                              <span className="font-medium">{kpi.name}</span>
                              <span className="text-gray-600">{kpi.value}%</span>
                            </div>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleRemoveCustomKpi(index)}
                              className="text-red-600 hover:text-red-700"
                            >
                              Remove
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-end space-x-4 pt-4 border-t">
                    <Button
                      variant="outline"
                      onClick={handleCancelKpiEdit}
                      disabled={submittingKpis}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleSaveKpis}
                      disabled={submittingKpis}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      {submittingKpis ? (
                        <>
                          <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-2" />
                          Save Changes
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ProjectDetail;
