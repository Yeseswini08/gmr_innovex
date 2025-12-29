import * as React from 'react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProjects, Project } from '../contexts/ProjectContext';
import Layout from './Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import RichTextEditor from './RichTextEditor';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const API_URL = import.meta.env.VITE_API_URL || 'https://projects-2-4rox.onrender.com/api';

// Debounce function to limit API calls
const debounce = (func: Function, wait: number) => {
  let timeout: ReturnType<typeof setTimeout>;
  return function executedFunction(...args: any[]) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

const NewProject = () => {
  const navigate = useNavigate();
  const { addProject, projects } = useProjects();
  const [startupSuggestions, setStartupSuggestions] = useState<Project[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [formData, setFormData] = useState<Omit<Project, 'id'>>({
    name: '',
    objective: '',
    owner: '',
    innovexSpoc: '',
    status: 'Commercial Discussion Underway',
    businessSegment: 'Aero Commercial',
    commencementDate: '',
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customStatus, setCustomStatus] = useState('');
  const [customStatuses, setCustomStatuses] = useState<string[]>([]);
  const [customKpis, setCustomKpis] = useState<Array<{name: string, value: number}>>([]);
  const [newKpiName, setNewKpiName] = useState('');
  const [newKpiValue, setNewKpiValue] = useState(50);
  const [selectedTechTypes, setSelectedTechTypes] = useState<string[]>([]);
  const [customTechTypes, setCustomTechTypes] = useState<string[]>([]);
  const [newTechType, setNewTechType] = useState('');
  const [showNewTechInput, setShowNewTechInput] = useState(false);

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

  const handleAddCustomKpi = () => {
    if (newKpiName.trim() && newKpiValue >= 0 && newKpiValue <= 100) {
      setCustomKpis([...customKpis, { name: newKpiName.trim(), value: newKpiValue }]);
      setNewKpiName('');
      setNewKpiValue(50);
    }
  };

  const handleRemoveCustomKpi = (index: number) => {
    setCustomKpis(customKpis.filter((_, i) => i !== index));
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
    
    if (!formData.name || !formData.objective || !formData.owner || !formData.commencementDate) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSubmitting(true);
      // Merge custom KPIs and tech types with default data
      const projectDataWithCustomKpis = {
        ...formData,
        customKpis: customKpis,
        techTypes: selectedTechTypes
      };
      await addProject(projectDataWithCustomKpis);
      toast({
        title: "Success",
        description: "Project created successfully",
      });
      navigate('/dashboard');
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create project. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Add this function after the existing handleInputChange function
  const searchStartups = async (name: string) => {
    if (!name.trim()) {
      setStartupSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    // First search in existing projects
    const matchingProjects = projects.filter(project => 
      project.startupName.toLowerCase().includes(name.toLowerCase())
    );

    // Get unique startups (in case same startup appears in multiple projects)
    const uniqueStartups = Array.from(new Set(matchingProjects.map(p => p.startupName)))
      .map(startupName => matchingProjects.find(p => p.startupName === startupName)!);

    setStartupSuggestions(uniqueStartups);
    setShowSuggestions(true);
  };

  // Debounced version of the search function
  const debouncedSearch = debounce(searchStartups, 300);

  const handleStartupSelect = (project: Project) => {
    setFormData(prev => ({
      ...prev,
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
    }));
    setShowSuggestions(false);
  };

  // Update the startup name input change handler
  const handleStartupNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    handleInputChange('startupName', value);
    debouncedSearch(value);
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/dashboard')}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          
          <h1 className="text-3xl font-bold text-gray-900">Create New Project</h1>
          <p className="text-gray-600 mt-1">Add a new pilot project to the Innovex platform</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Project Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="Enter project name"
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="owner">BU Spoc *</Label>
                    <Input
                      id="owner"
                      value={formData.owner}
                      onChange={(e) => handleInputChange('owner', e.target.value)}
                      placeholder="Enter Spoc name"
                      required
                    />
                  </div>
                </div>
                {/* Location Dropdown */}
                <div>
                  <Label htmlFor="location">Location *</Label>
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

                

                <div>
                  <Label htmlFor="objective">Project Objective *</Label>
                  <RichTextEditor
                    value={formData.objective}
                    onChange={(value) => handleInputChange('objective', value)}
                    placeholder="Enter project objective"
                    minHeight="100px"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="innovex">Innovex Spoc *</Label>
                    <Input
                      id="innovex"
                      value={formData.innovexSpoc}
                      onChange={(e) => handleInputChange('innovexSpoc', e.target.value)}
                      placeholder="Enter Spoc name"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="inOut">Inside/Outside</Label>
                    <Select value={formData.inOut} onValueChange={(value) => handleInputChange('inOut', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Inside out">Inside-out</SelectItem>
                        <SelectItem value="Outside in">Outside-in</SelectItem>
                        <SelectItem value="In house">In house</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="status">Status</Label>
                    <Select 
                      value={formData.status} 
                      onValueChange={(value) => {
                        if (value === 'other') {
                          setShowCustomInput(true);
                        } else {
                          setFormData(prev => ({ 
                            ...prev, 
                            status: value as typeof formData.status,
                            showCustomInput: false,
                            customStatus: ''
                          }));
                        }
                      }}
                    >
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
                        {customStatuses.map((status, index) => (
                          <SelectItem key={index} value={status}>{status}</SelectItem>
                        ))}
                        <SelectItem value="other">other</SelectItem>
                      </SelectContent>
                    </Select>
                    {showCustomInput && (
                      <div className="mt-2">
                        <Input
                          placeholder="Enter custom status"
                          value={customStatus}
                          onChange={(e) => {
                            const value = e.target.value;
                            handleInputChange('customStatus', value);
                            if (value && !customStatuses.includes(value)) {
                              setCustomStatuses([...customStatuses, value]);
                              setFormData(prev => ({
                                ...prev,
                                status: value as typeof formData.status
                              }));
                            }
                          }}
                        />
                      </div>
                    )}
                  </div>
                  
                  <div>
                    <Label htmlFor="businessSegment">Business Segment</Label>
                    <Select value={formData.businessSegment} onValueChange={(value) => handleInputChange('businessSegment', value)}>
                      <SelectTrigger>
                        <SelectValue />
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
                  
                  <div>
                    <Label htmlFor="commencementDate">Start Date *</Label>
                    <Input
                      id="commencementDate"
                      type="date"
                      value={formData.commencementDate}
                      onChange={(e) => handleInputChange('commencementDate', e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="duration">Duration (days)</Label>
                    <Input
                      id="duration"
                      type="number"
                      value={formData.duration}
                      onChange={(e) => handleInputChange('duration', parseInt(e.target.value))}
                      min="1"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="deploymentLikelihood">Deployment Likelihood</Label>
                    <Select value={formData.deploymentLikelihood} onValueChange={(value) => handleInputChange('deploymentLikelihood', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="Low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="businessImpact">Business Impact</Label>
                    <Select value={formData.businessImpact} onValueChange={(value) => handleInputChange('businessImpact', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Short-term">Short-term</SelectItem>
                        <SelectItem value="Long-term">Long-term</SelectItem>
                        <SelectItem value="Both">Both</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Project Description Section */}
            <Card>
              <CardHeader>
                <CardTitle>Project Description</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Tech Type Selection */}
                <div>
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

                <div>
                  <Label htmlFor="techDescription">Tech Description & Key Features</Label>
                  <RichTextEditor
                    value={formData.techDescription}
                    onChange={(value) => handleInputChange('techDescription', value)}
                    placeholder="Describe the technology used and key features of the project"
                    minHeight="100px"
                  />
                </div>

                <div>
                  <Label htmlFor="strategicSelection">Strategic Selection</Label>
                  <RichTextEditor
                    value={formData.strategicSelection}
                    onChange={(value) => handleInputChange('strategicSelection', value)}
                    placeholder="Explain why this project was strategically selected"
                    minHeight="100px"
                  />
                </div>

                <div>
                  <Label htmlFor="businessImpactDescription">Business Impact</Label>
                  <RichTextEditor
                    value={formData.businessImpactDescription}
                    onChange={(value) => handleInputChange('businessImpactDescription', value)}
                    placeholder="Provide detailed description of the business impact"
                    minHeight="100px"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Scalability Assessment */}
            <Card>
              <CardHeader>
                <CardTitle>Scalability Assessment</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label>Technical Scalability</Label>
                    <Select value={formData.scalabilityScore.technical} onValueChange={(value) => handleInputChange('scalabilityScore.technical', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="Low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label>Operational Scalability</Label>
                    <Select value={formData.scalabilityScore.operational} onValueChange={(value) => handleInputChange('scalabilityScore.operational', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="Low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label>Integration Scalability</Label>
                    <Select value={formData.scalabilityScore.integration} onValueChange={(value) => handleInputChange('scalabilityScore.integration', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="Low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* KPI Settings */}
            <Card>
              <CardHeader>
                <CardTitle>Initial KPI Targets</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="operationalEfficiency">Operational Efficiency (%)</Label>
                    <Input
                      id="operationalEfficiency"
                      type="number"
                      value={formData.kpis.operationalEfficiency}
                      onChange={(e) => handleInputChange('kpis.operationalEfficiency', parseInt(e.target.value))}
                      min="0"
                      max="100"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="userExperience">User Experience (%)</Label>
                    <Input
                      id="userExperience"
                      type="number"
                      value={formData.kpis.userExperience}
                      onChange={(e) => handleInputChange('kpis.userExperience', parseInt(e.target.value))}
                      min="0"
                      max="100"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="complianceSafety">Compliance & Safety (%)</Label>
                    <Input
                      id="complianceSafety"
                      type="number"
                      value={formData.kpis.complianceSafety}
                      onChange={(e) => handleInputChange('kpis.complianceSafety', parseInt(e.target.value))}
                      min="0"
                      max="100"
                    />
                  </div>
                </div>

                {/* Custom KPIs Section */}
                <div className="border-t pt-4">
                  <h4 className="font-medium text-gray-900 mb-4">Additional KPIs</h4>
                  
                  {/* Add Custom KPI Form */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <Label htmlFor="newKpiName">KPI Name</Label>
                      <Input
                        id="newKpiName"
                        value={newKpiName}
                        onChange={(e) => setNewKpiName(e.target.value)}
                        placeholder="e.g., Cost Savings"
                      />
                    </div>
                    <div>
                      <Label htmlFor="newKpiValue">Target Value (%)</Label>
                      <Input
                        id="newKpiValue"
                        type="number"
                        value={newKpiValue}
                        onChange={(e) => setNewKpiValue(parseInt(e.target.value) || 0)}
                        min="0"
                        max="100"
                      />
                    </div>
                    <div className="flex items-end">
                      <Button
                        type="button"
                        onClick={handleAddCustomKpi}
                        disabled={!newKpiName.trim()}
                        className="w-full"
                      >
                        Add KPI
                      </Button>
                    </div>
                  </div>

                  {/* Display Custom KPIs */}
                  {customKpis.length > 0 && (
                    <div className="space-y-2">
                      <h5 className="font-medium text-gray-700">Custom KPIs Added:</h5>
                      {customKpis.map((kpi, index) => (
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
              </CardContent>
            </Card>

            {/* Startup Information */}
            <Card>
              <CardHeader>
                <CardTitle>Startup Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="relative">
                  <Label htmlFor="startupName">Startup Name *</Label>
                  <Input
                    id="startupName"
                    value={formData.startupName}
                    onChange={handleStartupNameChange}
                    placeholder="Enter startup name"
                    required
                  />
                  {showSuggestions && startupSuggestions.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg max-h-60 overflow-auto">
                      {startupSuggestions.map((project, index) => (
                        <div
                          key={index}
                          className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                          onClick={() => handleStartupSelect(project)}
                        >
                          <div className="font-medium">{project.startupName}</div>
                          <div className="text-sm text-gray-600 truncate">{project.startupDescription}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <Label htmlFor="startupDescription">Startup Description *</Label>
                  <RichTextEditor
                    value={formData.startupDescription}
                    onChange={(value) => handleInputChange('startupDescription', value)}
                    placeholder="Enter startup description"
                    minHeight="100px"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="startupLocation">Location</Label>
                    <Input
                      id="startupLocation"
                      value={formData.startupLocation || ''}
                      onChange={(e) => handleInputChange('startupLocation', e.target.value)}
                      placeholder="Enter startup location"
                    />
                  </div>
                  <div>
                    <Label htmlFor="startupStage">Stage</Label>
                    <Select value={formData.startupStage || ''} onValueChange={(value) => handleInputChange('startupStage', value)}>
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
                  <div>
                    <Label htmlFor="fundingRaised">Funding Raised</Label>
                    <Input
                      id="fundingRaised"
                      value={formData.fundingRaised || ''}
                      onChange={(e) => handleInputChange('fundingRaised', e.target.value)}
                      placeholder="e.g., $1M Series A"
                    />
                  </div>
                  <div>
                    <Label htmlFor="startupWebsite">Startup Website</Label>
                    <Input
                      id="startupWebsite"
                      type="url"
                      value={formData.startupWebsite || ''}
                      onChange={(e) => handleInputChange('startupWebsite', e.target.value)}
                      placeholder="https://example.com"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="incubationDetails">Incubation Details</Label>
                  <RichTextEditor
                    value={formData.incubationDetails || ''}
                    onChange={(value) => handleInputChange('incubationDetails', value)}
                    placeholder="Enter incubation program details, accelerators, or mentorship programs"
                    minHeight="100px"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Founder Information */}
            <Card>
              <CardHeader>
                <CardTitle>Founder Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="founderName">Founder Name</Label>
                    <Input
                      id="founderName"
                      value={formData.founderName || ''}
                      onChange={(e) => handleInputChange('founderName', e.target.value)}
                      placeholder="Enter founder name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="founderEmail">Founder Email</Label>
                    <Input
                      id="founderEmail"
                      type="email"
                      value={formData.founderEmail || ''}
                      onChange={(e) => handleInputChange('founderEmail', e.target.value)}
                      placeholder="founder@startup.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="founderPhone">Founder Phone</Label>
                    <Input
                      id="founderPhone"
                      type="tel"
                      value={formData.founderPhone || ''}
                      onChange={(e) => handleInputChange('founderPhone', e.target.value)}
                      placeholder="phone number"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => navigate('/dashboard')}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="bg-blue-600 hover:bg-blue-700"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Create Project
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

export default NewProject;
