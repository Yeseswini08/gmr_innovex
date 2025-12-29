import * as React from 'react';
import { useState, useEffect } from 'react';
import { useProjects, Project } from '../contexts/ProjectContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Download, Eye, FileText, Loader2, CheckCircle2, Calendar, User, Target, TrendingUp } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import PptxGenJS from 'pptxgenjs';

interface PPTGeneratorProps {
  filteredProjects: Project[];
  loading: boolean;
}

interface SlidePreview {
  slideNumber: number;
  projectName: string;
  content: {
    title: string;
    commencementDate: string;
    plannedDuration: string;
    buSpoc: string;
    innovexSpoc: string;
    description: string;
    objective: string;
    status: string;
    businessImpact: string;
  };
}

const PPTGenerator: React.FC<PPTGeneratorProps> = ({ filteredProjects, loading }) => {
  const [selectedProjects, setSelectedProjects] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewData, setPreviewData] = useState<SlidePreview[]>([]);
  const [showPreview, setShowPreview] = useState(false);

  // Function to convert image to base64
  const getImageAsBase64 = async (imagePath: string): Promise<string> => {
    try {
      const response = await fetch(imagePath);
      const blob = await response.blob();
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            resolve(reader.result);
          } else {
            reject(new Error('Failed to convert image to base64'));
          }
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.error('Error loading image:', error);
      throw error;
    }
  };

  // Generate preview data when selected projects change
  useEffect(() => {
    const generatePreviewData = () => {
      const previews: SlidePreview[] = selectedProjects.map((projectId, index) => {
        const project = filteredProjects.find(p => p.id === projectId);
        if (!project) return null;

        const formatDate = (dateString: string) => {
          if (!dateString) return 'Not specified';
          try {
            return new Date(dateString).toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric'
            });
          } catch {
            return dateString;
          }
        };

        const formatDuration = (duration: number) => {
          if (!duration) return 'Not specified';
          if (duration === 1) return '1 month';
          return `${duration} months`;
        };

        return {
          slideNumber: index + 2, // +2 because slide 1 is intro
          projectName: project.name,
          content: {
            title: project.name,
            commencementDate: formatDate(project.commencementDate),
            plannedDuration: formatDuration(project.duration),
            buSpoc: project.owner || 'Not specified',
            innovexSpoc: project.innovexSpoc || 'Not specified',
            description: project.description || 'No description available',
            objective: project.objective || 'No objective specified',
            status: project.status || 'Status not available',
            businessImpact: project.businessImpact || 'Impact assessment pending'
          }
        };
      }).filter(Boolean) as SlidePreview[];

      setPreviewData(previews);
    };

    generatePreviewData();
  }, [selectedProjects, filteredProjects]);

  const handleProjectToggle = (projectId: string) => {
    setSelectedProjects(prev => 
      prev.includes(projectId) 
        ? prev.filter(id => id !== projectId)
        : [...prev, projectId]
    );
  };

  const handleSelectAll = () => {
    if (selectedProjects.length === filteredProjects.length) {
      setSelectedProjects([]);
    } else {
      setSelectedProjects(filteredProjects.map(p => p.id));
    }
  };

  const generatePPT = async () => {
    if (selectedProjects.length === 0) {
      toast({
        title: "No projects selected",
        description: "Please select at least one project to generate the presentation.",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);

    try {
      const pptx = new PptxGenJS();
      
      // Set presentation properties
      pptx.author = 'Pilot Pulse System';
      pptx.company = 'GMR Innovex';
      pptx.title = 'Project Portfolio Presentation';
      pptx.subject = 'Selected Projects Overview';

      // Load images as base64
      const introImageData = await getImageAsBase64('/images/intro.jpg');
      const thankYouImageData = await getImageAsBase64('/images/Thankyou.jpg');
      const backgroundImageData = await getImageAsBase64('/images/2.jpg');

      // Slide 1: Intro Slide with static image
      const introSlide = pptx.addSlide();
      introSlide.background = { color: 'ffffff' };
      
      // Add the intro image - cover entire slide
      introSlide.addImage({
        data: introImageData,
        x: 0,
        y: 0,
        w: '100%',
        h: '100%',
        sizing: { type: 'cover', w: '100%', h: '100%' }
      });

      // Generate slides for each selected project
      for (const projectId of selectedProjects) {
        const project = filteredProjects.find(p => p.id === projectId);
        if (!project) continue;

        const slide = pptx.addSlide();
        
        // Set background image
        slide.background = { 
          data: backgroundImageData
        };

        // Project title - white text, large and bold, centered
        slide.addText(project.name, {
          x: 0,
          y: 0,
          w: 10,
          h: 0.8,
          fontSize: 20,
          fontFace: 'Calibri',
          color: 'ffffff',
          bold: true,
          align: 'center'
        });

        // Left side content area with numbered list
        const leftContentX = 0.5;
        const leftContentY = 0.75;
        const contentWidth = 4.75;
        const lineHeight = 0.25;
        let currentY = leftContentY;

        // 1. Date of Commencement
        slide.addText(`1. Date of Commencement: ${project.commencementDate ? new Date(project.commencementDate).toLocaleDateString('en-GB') : 'Not specified'}`, {
          x: leftContentX,
          y: currentY,
          w: contentWidth,
          h: lineHeight,
          fontSize: 12,
          fontFace: 'Calibri',
          color: '000000',
          bold: true
        });
        currentY += lineHeight;

        // 2. Planned Duration
        slide.addText(`2. Planned Duration: ${project.duration ? `${project.duration} months` : 'Not specified'}`, {
          x: leftContentX,
          y: currentY,
          w: contentWidth,
          h: lineHeight,
          fontSize: 12,
          fontFace: 'Calibri',
          color: '000000',
          bold: true
        });
        currentY += lineHeight;

        // 3. Owner / Project Lead
        slide.addText(`3. Owner / Project Lead: ${project.owner || 'Not specified'}`, {
          x: leftContentX,
          y: currentY,
          w: contentWidth,
          h: lineHeight,
          fontSize: 12,
          fontFace: 'Calibri',
          color: '000000',
          bold: true
        });
        currentY += lineHeight;

        // 4. Innovex SPOC
        slide.addText(`4. Innovex SPOC: ${project.innovexSpoc || 'Not specified'}`, {
          x: leftContentX,
          y: currentY,
          w: contentWidth,
          h: lineHeight,
          fontSize: 12,
          fontFace: 'Calibri',
          color: '000000',
          bold: true
        });
        currentY += lineHeight;

         // 5. Technology / Service Under Evaluation
         slide.addText(`5. Technology / Service Under Evaluation:`, {
           x: leftContentX,
           y: currentY,
           w: contentWidth,
           h: lineHeight,
           fontSize: 12,
           fontFace: 'Calibri',
           color: '000000',
           bold: true
         });
         currentY += lineHeight + 0.1;
         
         // Calculate dynamic height for description based on text length
         const descriptionText = project.description || 'No description available';
         const descriptionHeight = Math.max(0.3, Math.ceil(descriptionText.length / 80) * 0.2);
         
         slide.addText(descriptionText, {
           x: leftContentX + 0.2,
           y: currentY,
           w: contentWidth - 0.2,
           h: descriptionHeight,
           fontSize: 12,
           fontFace: 'Calibri',
           color: '000000'
         });
         currentY += descriptionHeight + 0.1;

         // 6. Objective of the Pilot
         slide.addText(`6. Objective of the Pilot:`, {
           x: leftContentX,
           y: currentY,
           w: contentWidth,
           h: lineHeight,
           fontSize: 12,
           fontFace: 'Calibri',
           color: '000000',
           bold: true
         });
         currentY += lineHeight + 0.1;
         
         // Calculate dynamic height for objective based on text length
         const objectiveText = project.objective || 'No objective specified';
         const objectiveHeight = Math.max(0.3, Math.ceil(objectiveText.length / 80) * 0.2);
         
         slide.addText(objectiveText, {
           x: leftContentX + 0.2,
           y: currentY,
           w: contentWidth - 0.2,
           h: objectiveHeight,
           fontSize: 12,
           fontFace: 'Calibri',
           color: '000000'
         });
         currentY += objectiveHeight + 0.1;

         // 7. Next Steps & Recommendations
         slide.addText(`7. Next Steps & Recommendations:`, {
           x: leftContentX,
           y: currentY,
           w: contentWidth,
           h: lineHeight,
           fontSize: 12,
           fontFace: 'Calibri',
           color: '000000',
           bold: true
         });
         currentY += lineHeight + 0.05;
         
         // Status with dynamic height
         const statusText = `• Status: ${project.status || 'Not specified'}`;
         const statusHeight = Math.max(lineHeight, Math.ceil(statusText.length / 80) * 0.2);
         slide.addText(statusText, {
           x: leftContentX + 0.2,
           y: currentY,
           w: contentWidth - 0.2,
           h: statusHeight,
           fontSize: 12,
           fontFace: 'Calibri',
           color: '000000'
         });
         currentY += statusHeight + 0.05;
         
         // Next Steps with dynamic height
         const nextStepsText = `• Next Steps: ${project.nextSteps || 'To be determined'}`;
         const nextStepsHeight = Math.max(lineHeight, Math.ceil(nextStepsText.length / 80) * 0.2);
         slide.addText(nextStepsText, {
           x: leftContentX + 0.2,
           y: currentY,
           w: contentWidth - 0.2,
           h: nextStepsHeight,
           fontSize: 12,
           fontFace: 'Calibri',
           color: '000000'
         });
         currentY += nextStepsHeight + 0.1;

         // 8. Business Impact
         slide.addText(`8. Business Impact:`, {
           x: leftContentX,
           y: currentY,
           w: contentWidth,
           h: lineHeight,
           fontSize: 12,
           fontFace: 'Calibri',
           color: '000000',
           bold: true
         });
         currentY += lineHeight + 0.05;
         
         // Impact Level with dynamic height
         const impactText = `• Impact Level: ${project.businessImpact || 'Not specified'}`;
         const impactHeight = Math.max(lineHeight, Math.ceil(impactText.length / 80) * 0.2);
         slide.addText(impactText, {
           x: leftContentX + 0.2,
           y: currentY,
           w: contentWidth - 0.2,
           h: impactHeight,
           fontSize: 12,
           fontFace: 'Calibri',
           color: '000000'
         });
         currentY += impactHeight + 0.05;
         
         // Segment with dynamic height
         const segmentText = `• Segment: ${project.businessSegment || 'Not specified'}`;
         const segmentHeight = Math.max(lineHeight, Math.ceil(segmentText.length / 80) * 0.2);
         slide.addText(segmentText, {
           x: leftContentX + 0.2,
           y: currentY,
           w: contentWidth - 0.2,
           h: segmentHeight,
           fontSize: 12,
           fontFace: 'Calibri',
           color: '000000'
         });
         currentY += segmentHeight;

        // Right side - Project image if available
        if (project.photos && project.photos.length > 0) {
          try {
            const projectImageData = await getImageAsBase64(project.photos[0]);
            slide.addImage({
              data: projectImageData,
              x: 5.5,
              y: 1.5,
              w: 4,
              h: 3,
              sizing: { type: 'contain', w: 4, h: 3 }
            });
          } catch (error) {
            console.log('Could not load project image:', error);
          }
        }


      }

      // Last Slide: Thank You Slide with static image
      const thankYouSlide = pptx.addSlide();
      thankYouSlide.background = { color: 'ffffff' };
      
      // Add the thank you image - cover entire slide
      thankYouSlide.addImage({
        data: thankYouImageData,
        x: 0,
        y: 0,
        w: '100%',
        h: '100%',
        sizing: { type: 'cover', w: '100%', h: '100%' }
      });

      // Save and download the presentation
      const fileName = `Project_Portfolio_${new Date().toISOString().split('T')[0]}.pptx`;
      await pptx.writeFile({ fileName });

      toast({
        title: "Presentation Generated",
        description: `Successfully generated presentation with ${selectedProjects.length} projects.`,
        variant: "default"
      });

    } catch (error) {
      console.error('Error generating PPT:', error);
      toast({
        title: "Generation Failed",
        description: "There was an error generating the presentation. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePreview = () => {
    if (selectedProjects.length === 0) {
      toast({
        title: "No projects selected",
        description: "Please select at least one project to preview the presentation.",
        variant: "destructive"
      });
      return;
    }
    setShowPreview(true);
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            PowerPoint Generator
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin mr-2" />
            <span className="text-gray-600">Loading projects...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            PowerPoint Generator
          </div>
          <Badge variant="outline" className="ml-2">
            {selectedProjects.length} of {filteredProjects.length} selected
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Selection Controls */}
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={handleSelectAll}
            className="text-xs"
          >
            {selectedProjects.length === filteredProjects.length ? 'Deselect All' : 'Select All'}
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handlePreview}
            disabled={selectedProjects.length === 0}
            className="text-xs"
          >
            <Eye className="w-4 h-4 mr-1" />
            Preview
          </Button>
          
          <Button
            onClick={generatePPT}
            disabled={selectedProjects.length === 0 || isGenerating}
            className="text-xs"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-1" />
                Download PPT
              </>
            )}
          </Button>
        </div>

        {/* Project Selection List */}
        <ScrollArea className="h-64 border rounded-md p-4">
          <div className="space-y-3">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className={`flex items-start space-x-3 p-3 rounded-lg border transition-colors ${
                  selectedProjects.includes(project.id)
                    ? 'bg-blue-50 border-blue-200'
                    : 'bg-white border-gray-200 hover:bg-gray-50'
                }`}
              >
                <Checkbox
                  checked={selectedProjects.includes(project.id)}
                  onCheckedChange={() => handleProjectToggle(project.id)}
                  className="mt-1"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium text-sm text-gray-900 truncate">
                      {project.name}
                    </h4>
                    {selectedProjects.includes(project.id) && (
                      <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-xs text-gray-600 mb-2">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {project.commencementDate 
                        ? new Date(project.commencementDate).toLocaleDateString('en-GB')
                        : 'No date'
                      }
                    </div>
                    <div className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {project.owner || 'No owner'}
                    </div>
                    <div className="flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      {project.status || 'No status'}
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 line-clamp-2">
                    {project.description || 'No description available'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        {/* Preview Dialog */}
        <Dialog open={showPreview} onOpenChange={setShowPreview}>
          <DialogContent className="max-w-4xl max-h-[80vh]">
            <DialogHeader>
              <DialogTitle>Presentation Preview</DialogTitle>
            </DialogHeader>
            <ScrollArea className="max-h-[60vh] pr-4">
              <div className="space-y-6">
                {/* Intro Slide Preview */}
                <div className="border rounded-lg p-4 bg-white">
                  <h3 className="text-lg font-bold text-gray-900 mb-3 border-b border-blue-500 pb-2">
                    Slide 1: Introduction
                  </h3>
                  <div className="bg-gray-100 p-4 rounded-lg text-center">
                    <img 
                      src="/images/intro.jpg" 
                      alt="Intro Slide" 
                      className="max-w-full h-auto mx-auto rounded"
                      style={{ maxHeight: '200px' }}
                    />
                    <p className="text-sm text-gray-600 mt-2">GMR Innovex Introduction Slide</p>
                  </div>
                </div>

                {/* Project Slides Preview */}
                {previewData.map((slide, index) => (
                  <div key={index} className="border rounded-lg p-4 bg-white">
                    <h3 className="text-lg font-bold text-gray-900 mb-3 border-b border-blue-500 pb-2">
                      Slide {slide.slideNumber}: {slide.content.title}
                    </h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="space-y-2">
                        <div><strong>Commencement Date:</strong> {slide.content.commencementDate}</div>
                        <div><strong>Planned Duration:</strong> {slide.content.plannedDuration}</div>
                        <div><strong>BU SPOC:</strong> {slide.content.buSpoc}</div>
                        <div><strong>Innovex SPOC:</strong> {slide.content.innovexSpoc}</div>
                      </div>
                      <div className="space-y-2">
                        <div><strong>Status:</strong> {slide.content.status}</div>
                        <div><strong>Business Impact:</strong> {slide.content.businessImpact}</div>
                      </div>
                    </div>
                    <div className="mt-4 space-y-2">
                      <div><strong>Description:</strong></div>
                      <p className="text-gray-700 text-sm">{slide.content.description}</p>
                      <div><strong>Objective:</strong></div>
                      <p className="text-gray-700 text-sm">{slide.content.objective}</p>
                    </div>
                  </div>
                ))}

                {/* Thank You Slide Preview */}
                <div className="border rounded-lg p-4 bg-white">
                  <h3 className="text-lg font-bold text-gray-900 mb-3 border-b border-blue-500 pb-2">
                    Slide {selectedProjects.length + 2}: Thank You
                  </h3>
                  <div className="bg-gray-100 p-4 rounded-lg text-center">
                    <img 
                      src="/images/Thankyou.jpg" 
                      alt="Thank You Slide" 
                      className="max-w-full h-auto mx-auto rounded"
                      style={{ maxHeight: '200px' }}
                    />
                    <p className="text-sm text-gray-600 mt-2">Thank You Slide</p>
                  </div>
                </div>
              </div>
            </ScrollArea>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default PPTGenerator;
