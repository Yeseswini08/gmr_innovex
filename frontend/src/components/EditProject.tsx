import * as React from 'react';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProjects, Project } from '../contexts/ProjectContext';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import RichTextEditor from './RichTextEditor';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import Layout from './Layout';

const EditProject = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getProject, updateProject } = useProjects();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<Omit<Project, 'id'>>({
    name: '',
    description: '',
    objective: '',
    owner: '',
    innovexSpoc: '',
    status: '',
    businessSegment: '',
    commencementDate: '',
    completionDate: '',
    duration: 90,
    inOut: 'Inside out',
    deploymentLikelihood: 'Medium',
    businessImpact: 'Short-term',
    scalabilityScore: {
      technical: 'Medium',
      operational: 'Medium',
      integration: 'Medium',
    },
    kpis: {
      operationalEfficiency: 50,
      userExperience: 50,
      complianceSafety: 50,
    },
    nextSteps: '',
    startupName: '',
    startupDescription: '',
    startupWebsite: '',
    startupLocation: '',
    startupStage: '',
    fundingRaised: '',
    incubationDetails: '',
    founderName: '',
    founderEmail: '',
    founderPhone: '',
    photos: [],
    progressUpdates: [],
    priority: undefined,
    location: '',
    techDescription: '',
    strategicSelection: '',
    businessImpactDescription: '',
    techTypes: [],
  });
  const [selectedTechTypes, setSelectedTechTypes] = useState<string[]>([]);
  const [customTechTypes, setCustomTechTypes] = useState<string[]>([]);
  const [newTechType, setNewTechType] = useState('');
  const [showNewTechInput, setShowNewTechInput] = useState(false);

  useEffect(() => {
    const fetchProject = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const project = await getProject(id);
        if (project) {
          setFormData({
            name: project.name,
            description: project.description,
            objective: project.objective,
            owner: project.owner,
            innovexSpoc: project.innovexSpoc,
            status: project.status,
            businessSegment: project.businessSegment,
            commencementDate: new Date(project.commencementDate).toISOString().split('T')[0],
            completionDate: project.completionDate ? new Date(project.completionDate).toISOString().split('T')[0] : '',
            duration: project.duration,
            inOut: project.inOut,
            deploymentLikelihood: project.deploymentLikelihood,
            businessImpact: project.businessImpact,
            scalabilityScore: project.scalabilityScore,
            kpis: project.kpis,
            nextSteps: project.nextSteps,
            startupName: project.startupName,
            startupDescription: project.startupDescription,
            startupWebsite: project.startupWebsite || '',
            startupLocation: project.startupLocation || '',
            startupStage: project.startupStage || '',
            fundingRaised: project.fundingRaised || '',
            incubationDetails: project.incubationDetails || '',
            founderName: project.founderName || '',
            founderEmail: project.founderEmail || '',
            founderPhone: project.founderPhone || '',
            photos: project.photos || [],
            progressUpdates: project.progressUpdates || [],
            priority: project.priority,
            location: project.location || '',
            techDescription: project.techDescription || '',
            strategicSelection: project.strategicSelection || '',
            businessImpactDescription: project.businessImpactDescription || '',
            techTypes: project.techTypes || []
          });
          // Initialize selected tech types
          setSelectedTechTypes(project.techTypes || []);
          // Extract custom tech types (anything not AI or IoT)
          const standardTypes = ['AI', 'IoT'];
          setCustomTechTypes((project.techTypes || []).filter(type => !standardTypes.includes(type)));
        } else {
          toast.error('Project not found');
          navigate('/dashboard');
        }
      } catch (error) {
        console.error('Error fetching project:', error);
        toast.error('Failed to load project');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [id, getProject, navigate]);

  const handleInputChange = (field: string, value: any) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => {
        const parentValue = prev[parent as keyof typeof prev];
        if (typeof parentValue === 'object' && parentValue !== null) {
          return {
            ...prev,
            [parent]: {
              ...parentValue,
              [child]: value
            }
          };
        }
        return prev;
      });
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleTechTypeToggle = (techType: string) => {
    setSelectedTechTypes(prev => 
      prev.includes(techType) 
        ? prev.filter(type => type !== techType)
        : [...prev, techType]
    );
  };

  const handleAddTechType = () => {
    if (newTechType.trim() && !customTechTypes.includes(newTechType.trim())) {
      setCustomTechTypes([...customTechTypes, newTechType.trim()]);
      setSelectedTechTypes([...selectedTechTypes, newTechType.trim()]);
      setNewTechType('');
      setShowNewTechInput(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    try {
      setSubmitting(true);
      await updateProject(id, { ...formData, techTypes: selectedTechTypes });
      toast.success('Project updated successfully');
      navigate(`/projects/${id}`);
    } catch (error) {
      console.error('Error updating project:', error);
      toast.error('Failed to update project');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">Loading...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={() => navigate(`/projects/${id}`)}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Project
          </Button>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Edit Project</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name">Project Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="owner">Project Owner</Label>
              <Input
                id="owner"
                value={formData.owner}
                onChange={(e) => handleInputChange('owner', e.target.value)}
                required
              />
            </div>

            {/* Location Dropdown */}
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Select value={formData.location} onValueChange={(value) => {
                handleInputChange('location', value);
                // Reset business segment when location changes to avoid invalid combinations
                if (value === 'Energy') {
                  handleInputChange('businessSegment', 'GADL');
                } else {
                  handleInputChange('businessSegment', 'Aero Commercial');
                }
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Hyderabad">Hyderabad</SelectItem>
                  <SelectItem value="Delhi">Delhi</SelectItem>
                  <SelectItem value="Energy">Energy</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="innovexSpoc">Innovex SPOC</Label>
              <Input
                id="innovexSpoc"
                value={formData.innovexSpoc}
                onChange={(e) => handleInputChange('innovexSpoc', e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={formData.status} onValueChange={(value) => handleInputChange('status', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                <SelectItem value="Commercial Discussion Underway">Commercial Discussion Underway</SelectItem>
                        <SelectItem value="Deployment Ongoing">Deployment Ongoing</SelectItem>
                        <SelectItem value="deation to be done">Ideation to be done</SelectItem>
                        <SelectItem value="POC to begin soon">POc to begin soon</SelectItem>
                        <SelectItem value="POC ongoing">POC ongoing</SelectItem>
                        <SelectItem value="No Go-alterntive soultion found">No Go-alterntive soultion found</SelectItem>
                        <SelectItem value="No Go-BU b/w limited/ Not a priority">No Go-BU b/w limited/ Not a priority</SelectItem>
                        <SelectItem value="No Go-High cost">No Go-High Cost</SelectItem>
                        <SelectItem value="Scaled Deployment">Scale Deployment done</SelectItem>
                        <SelectItem value="No Go - POC Not Successful">No Go - POC Not Successful</SelectItem>
                        <SelectItem value="Startup evaluation by BU in progress">Startup evaluation by BU in progress</SelectItem>
                        <SelectItem value="On Hold - Awaiting Business Inputs">On Hold - Awaiting Business Inputs</SelectItem>
                        <SelectItem value="No Go - No fitment">No Go - No fitment</SelectItem>
                        <SelectItem value="No Go - No Budget with BU">No Go - No Budget with BU</SelectItem>
                        <SelectItem value="Scope in discussion">Scope in discussion</SelectItem>
                        <SelectItem value="No relevant startups">No relevant startups</SelectItem>
                        <SelectItem value="Product development ongoing">Product development ongoing</SelectItem>
                        <SelectItem value="Startups evaluation by Innovex in progress">Startups evaluation by Innovex in progress</SelectItem>
                        <SelectItem value="On Hold - BU awaiting leadership go-ahead">On Hold - BU awaiting leadership go-ahead</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="businessSegment">Business Segment</Label>
              <Select value={formData.businessSegment} onValueChange={(value) => handleInputChange('businessSegment', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select business segment" />
                </SelectTrigger>
                <SelectContent>
                  {formData.location === 'Energy' ? (
                    // Energy-specific BU segments
                    <>
                      <SelectItem value="GADL">GADL</SelectItem>
                      <SelectItem value="GEMS">GEMS</SelectItem>
                      <SelectItem value="GKEL">GKEL</SelectItem>
                      <SelectItem value="GWEL">GWEL</SelectItem>
                      <SelectItem value="GMR Energy">GMR Energy</SelectItem>
                      <SelectItem value="International airport">International airport</SelectItem>
                      <SelectItem value="Legal">Legal</SelectItem>
                      <SelectItem value="Power trading">Power trading</SelectItem>
                      <SelectItem value="Renewable Team">Renewable Team</SelectItem>
                      <SelectItem value="Smart meter team">Smart meter team</SelectItem>
                    </>
                  ) : (
                    // Default BU segments for non-Energy locations
                    <>
                      <SelectItem value="Aero Commercial">Aero Commercial</SelectItem>
                      <SelectItem value="Airside Ops">Airside Ops</SelectItem>
                      <SelectItem value="AOCC">AOCC</SelectItem>
                      <SelectItem value="Aviation academy">Aviation academy</SelectItem>
                      <SelectItem value="Cargo">Cargo</SelectItem>
                      <SelectItem value="CFL">CFL</SelectItem>
                      <SelectItem value="Construction">Construction</SelectItem>
                      <SelectItem value="Development">Development</SelectItem>
                      <SelectItem value="Finance&Account">Finance&Account</SelectItem>
                      <SelectItem value="FMS">FMS</SelectItem>
                      <SelectItem value="Geokno">Geokno</SelectItem>
                      <SelectItem value="GTD">GTD</SelectItem>
                      <SelectItem value="HDF">HDF</SelectItem>
                      <SelectItem value="HR">HR</SelectItem>
                      <SelectItem value="Innovex">Innovex</SelectItem>
                      <SelectItem value="IT">IT</SelectItem>
                      <SelectItem value="Landscape">Landscape</SelectItem>
                      <SelectItem value="Legal">Legal</SelectItem>
                      <SelectItem value="Master Planning">Master Planning</SelectItem>
                      <SelectItem value="MRO">MRO</SelectItem>
                      <SelectItem value="Non Aero Commercials">Non Aero Commercials</SelectItem>
                      <SelectItem value="Passenger Experience">Passenger Experience</SelectItem>
                      <SelectItem value="Security & Survillence">Security & Survillence</SelectItem>
                      <SelectItem value="SPF">SPF</SelectItem>
                      <SelectItem value="SSC">SSC</SelectItem>
                      <SelectItem value="Terminal Ops">Terminal Ops</SelectItem>
                      <SelectItem value="Transport">Transport</SelectItem>
                      <SelectItem value="P & E">P&E</SelectItem>
                    </>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="commencementDate">Start Date</Label>
              <Input
                id="commencementDate"
                type="date"
                value={formData.commencementDate}
                onChange={(e) => handleInputChange('commencementDate', e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="completionDate">Completion Date</Label>
              <Input
                id="completionDate"
                type="date"
                value={formData.completionDate}
                onChange={(e) => handleInputChange('completionDate', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Duration (days)</Label>
              <Input
                id="duration"
                type="number"
                value={formData.duration}
                onChange={(e) => handleInputChange('duration', parseInt(e.target.value))}
                min="1"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="inOut">Inside/Outside</Label>
              <Select value={formData.inOut} onValueChange={(value) => handleInputChange('inOut', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Inside out">Inside-out</SelectItem>
                  <SelectItem value="Outside in">Outside-in</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="deploymentLikelihood">Deployment Likelihood</Label>
              <Select value={formData.deploymentLikelihood} onValueChange={(value) => handleInputChange('deploymentLikelihood', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select likelihood" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="businessImpact">Business Impact</Label>
              <Select value={formData.businessImpact} onValueChange={(value) => handleInputChange('businessImpact', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select impact" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Short-term">Short-term</SelectItem>
                  <SelectItem value="Long-term">Long-term</SelectItem>
                  <SelectItem value="Both">Both</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Input
                id="priority"
                type="number"
                value={formData.priority || ''}
                onChange={(e) => handleInputChange('priority', e.target.value ? parseInt(e.target.value) : undefined)}
                min="1"
                placeholder="Enter priority number (1 = highest)"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="objective">Objective</Label>
              <RichTextEditor
                value={formData.objective}
                onChange={(value) => handleInputChange('objective', value)}
                minHeight="100px"
              />
            </div>

            {/* Project Description Section */}
            <div className="space-y-4 p-4 border rounded-lg bg-gray-50">
              <h3 className="text-lg font-semibold text-gray-900">Project Description</h3>
              
              {/* Tech Type Selection */}
              <div className="space-y-2">
                <Label>Technology Type</Label>
                <div className="mt-2 space-y-2">
                  <div className="flex flex-wrap gap-2">
                    {['AI', 'IoT'].map((techType) => (
                      <button
                        key={techType}
                        type="button"
                        onClick={() => handleTechTypeToggle(techType)}
                        className={`px-4 py-2 rounded-md border transition-colors ${
                          selectedTechTypes.includes(techType)
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white text-gray-700 border-gray-300 hover:border-blue-500'
                        }`}
                      >
                        {techType}
                      </button>
                    ))}
                    {customTechTypes.map((techType) => (
                      <button
                        key={techType}
                        type="button"
                        onClick={() => handleTechTypeToggle(techType)}
                        className={`px-4 py-2 rounded-md border transition-colors ${
                          selectedTechTypes.includes(techType)
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white text-gray-700 border-gray-300 hover:border-blue-500'
                        }`}
                      >
                        {techType}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setShowNewTechInput(true)}
                      className="px-4 py-2 rounded-md border border-dashed border-gray-300 text-gray-500 hover:border-blue-500 hover:text-blue-600 transition-colors"
                    >
                      + Add New
                    </button>
                  </div>
                  
                  {showNewTechInput && (
                    <div className="flex gap-2 mt-2">
                      <Input
                        placeholder="Enter tech type (e.g., Blockchain, ML)"
                        value={newTechType}
                        onChange={(e) => setNewTechType(e.target.value)}
                        className="flex-1"
                        autoFocus
                      />
                      <Button
                        type="button"
                        onClick={handleAddTechType}
                        disabled={!newTechType.trim()}
                      >
                        Add
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setShowNewTechInput(false);
                          setNewTechType('');
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="techDescription">Tech Description & Key Features</Label>
                <RichTextEditor
                  value={formData.techDescription || ''}
                  onChange={(value) => handleInputChange('techDescription', value)}
                  placeholder="Describe the technology used and key features of the project"
                  minHeight="100px"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="strategicSelection">Strategic Selection</Label>
                <RichTextEditor
                  value={formData.strategicSelection || ''}
                  onChange={(value) => handleInputChange('strategicSelection', value)}
                  placeholder="Explain why this project was strategically selected"
                  minHeight="100px"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="businessImpactDescription">Business Impact</Label>
                <RichTextEditor
                  value={formData.businessImpactDescription || ''}
                  onChange={(value) => handleInputChange('businessImpactDescription', value)}
                  placeholder="Provide detailed description of the business impact"
                  minHeight="100px"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="startupName">Startup Name</Label>
              <Input
                id="startupName"
                value={formData.startupName}
                onChange={(e) => handleInputChange('startupName', e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="startupDescription">Startup Description</Label>
              <RichTextEditor
                value={formData.startupDescription}
                onChange={(value) => handleInputChange('startupDescription', value)}
                minHeight="100px"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="startupWebsite">Startup Website</Label>
              <Input
                id="startupWebsite"
                type="url"
                value={formData.startupWebsite}
                onChange={(e) => handleInputChange('startupWebsite', e.target.value)}
                placeholder="https://example.com"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startupLocation">Startup Location</Label>
                <Input
                  id="startupLocation"
                  value={formData.startupLocation}
                  onChange={(e) => handleInputChange('startupLocation', e.target.value)}
                  placeholder="Enter startup location"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="startupStage">Startup Stage</Label>
                <Select value={formData.startupStage} onValueChange={(value) => handleInputChange('startupStage', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select startup stage" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Idea">Idea</SelectItem>
                    <SelectItem value="MVP">MVP</SelectItem>
                    <SelectItem value="Early Stage">Early Stage</SelectItem>
                    <SelectItem value="Growth Stage">Growth Stage</SelectItem>
                    <SelectItem value="Scale-up">Scale-up</SelectItem>
                    <SelectItem value="Mature">Mature</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fundingRaised">Funding Raised</Label>
                <Input
                  id="fundingRaised"
                  value={formData.fundingRaised}
                  onChange={(e) => handleInputChange('fundingRaised', e.target.value)}
                  placeholder="e.g., $1M Series A"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="incubationDetails">Incubation Details</Label>
                <Input
                  id="incubationDetails"
                  value={formData.incubationDetails}
                  onChange={(e) => handleInputChange('incubationDetails', e.target.value)}
                  placeholder="Enter incubation details"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="founderName">Founder Name</Label>
                <Input
                  id="founderName"
                  value={formData.founderName}
                  onChange={(e) => handleInputChange('founderName', e.target.value)}
                  placeholder="Enter founder name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="founderEmail">Founder Email</Label>
                <Input
                  id="founderEmail"
                  type="email"
                  value={formData.founderEmail}
                  onChange={(e) => handleInputChange('founderEmail', e.target.value)}
                  placeholder="founder@startup.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="founderPhone">Founder Phone</Label>
                <Input
                  id="founderPhone"
                  type="tel"
                  value={formData.founderPhone}
                  onChange={(e) => handleInputChange('founderPhone', e.target.value)}
                  placeholder="phone number"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(`/projects/${id}`)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default EditProject; 