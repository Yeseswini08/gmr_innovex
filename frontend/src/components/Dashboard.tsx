//Dashboard
import * as React from 'react';
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useProjects, Project } from '../contexts/ProjectContext';
import Layout from './Layout';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Building2, Calendar, TrendingUp, Star, Info, Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, ComposedChart,
  Treemap,LabelList
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Folders } from "lucide-react";

interface Engagement {
  id: string;
  title: string;
  engagementType: 'external' | 'internal';
  location: string;
  date: string;
}

const getApiUrl = () => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl) {
    const cleanUrl = envUrl.replace(/\/$/, '');
    return cleanUrl.endsWith('/api') ? cleanUrl : `${cleanUrl}/api`;
  }
  return import.meta.env.DEV ? '/api' : 'http://localhost:8000/api';
};

const API_URL = getApiUrl();

const COLORS = {
  primary: '#3b82f6',
  secondary: '#8b5cf6',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#06b6d4',
  chart: ["#1E40AF", // Strong Blue
  "#F43F5E", // Vibrant Pink/Red
  "#10B981", // Bright Green
  "#F59E0B", // Orange/Gold
  "#8B5CF6", // Purple
  "#06B6D4", // Cyan
  "#E879F9", // Soft Magenta
  "#F97316", // Bright Orange
  "#3B82F6" ]
};
const ATTRACTIVE_COLORS = [
  "#1E40AF", // Strong Blue
  "#F43F5E", // Vibrant Pink/Red
  "#10B981", // Bright Green
  "#F59E0B", // Orange/Gold
  "#8B5CF6", // Purple
  "#06B6D4", // Cyan
  "#E879F9", // Soft Magenta
  "#F97316", // Bright Orange
  "#3B82F6"  // Blue Accent
];
const Dashboard = () => {
  const { user } = useAuth();
  const { projects, loading } = useProjects();
  const navigate = useNavigate();
  const [mainLocationFilter, setMainLocationFilter] = useState('all');
  const [engagements, setEngagements] = useState<Engagement[]>([]);
  const [filteredEngagements, setFilteredEngagements] = useState<Engagement[]>([]);
  const [loadingEngagements, setLoadingEngagements] = useState(true);
  const [allFilteredProjects, setAllFilteredProjects] = useState<Project[]>([]);
  const [selectedStage, setSelectedStage] = useState("all");
  const [selectedTech, setSelectedTech] = useState("all");
  const [selectedScalability, setSelectedScalability] = useState<
  "technical" | "operational" | "integration"
>("technical");
  useEffect(() => {
  console.log("Stage:", selectedStage);
  console.log("Tech:", selectedTech);
}, [selectedStage, selectedTech]);
useEffect(() => {
  if (projects.length > 0) console.log("📊 Projects fetched:", projects);
}, [projects]);

// Example: safely access first project's scalability
const firstProject = projects[0];
console.log("🔥 Scalability:", firstProject?.scalabilityScore);




  // Fetch engagements from database
  useEffect(() => {
    const fetchEngagements = async () => {
      try {
        setLoadingEngagements(true);
        const apiUrl = `${API_URL}/engagements?limit=1000`;
        console.log('🔄 Fetching engagements from API:', apiUrl);
        console.log('📍 Current API_URL:', API_URL);
        
        const response = await fetch(apiUrl, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        console.log('📡 Response status:', response.status, response.statusText);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('❌ Response error:', errorText);
          throw new Error(`Failed to fetch engagements: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log('✅ Fetched engagements from database:', data.length, 'engagements');
        console.log('📋 Sample engagement:', data[0] || 'No engagements found');
        
        if (Array.isArray(data)) {
          setEngagements(data);
        } else {
          console.error('❌ Invalid data format, expected array:', data);
          setEngagements([]);
        }
      } catch (error) {
        console.error('❌ Error fetching engagements:', error);
        console.error('❌ Error details:', error instanceof Error ? error.message : String(error));
        // Set empty array on error to prevent crashes
        setEngagements([]);
      } finally {
        setLoadingEngagements(false);
      }
    };
    
    fetchEngagements();
  }, []);

  // Filter engagements based on location filter
  useEffect(() => {
    let filtered = [...engagements];
    
    // Apply location filter if not 'all'
    if (mainLocationFilter && mainLocationFilter !== 'all') {
      filtered = filtered.filter(e => e.location === mainLocationFilter);
    }
    
    setFilteredEngagements(filtered);
    console.log('📊 Filtered engagements:', filtered.length, 'out of', engagements.length, 'for location:', mainLocationFilter);
  }, [engagements, mainLocationFilter]);

  // Filter projects from context based on location filter
  useEffect(() => {
    let filtered = [...projects];
    if (mainLocationFilter && mainLocationFilter !== 'all') {
      filtered = filtered.filter(p => p.location === mainLocationFilter);
    }
    setAllFilteredProjects(filtered);
  }, [projects, mainLocationFilter]);

  // Calculate metrics
  const totalProjects = allFilteredProjects.length;
  const totalEngagements = filteredEngagements.length;
  const highPriorityProjects = allFilteredProjects.filter(p => p.deploymentLikelihood === 'High').length;
  
  // Animated counter states
  const [animatedProjects, setAnimatedProjects] = useState(0);
  const [animatedEngagements, setAnimatedEngagements] = useState(0);
  const [animatedHighPriority, setAnimatedHighPriority] = useState(0);
  const projectsRef = useRef(totalProjects);
  const engagementsRef = useRef(totalEngagements);
  const highPriorityRef = useRef(highPriorityProjects);

  // Animate counter for projects
  useEffect(() => {
    const duration = 1000; // 1 second
    const steps = 30;
    const increment = (totalProjects - projectsRef.current) / steps;
    const stepDuration = duration / steps;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      const nextValue = Math.min(
        Math.round(projectsRef.current + increment * currentStep),
        totalProjects
      );
      setAnimatedProjects(nextValue);
      
      if (currentStep >= steps) {
        setAnimatedProjects(totalProjects);
        projectsRef.current = totalProjects;
        clearInterval(timer);
      }
    }, stepDuration);

    return () => clearInterval(timer);
  }, [totalProjects]);

  // Animate counter for engagements
  useEffect(() => {
    const duration = 1000; // 1 second
    const steps = 30;
    const increment = (totalEngagements - engagementsRef.current) / steps;
    const stepDuration = duration / steps;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      const nextValue = Math.min(
        Math.round(engagementsRef.current + increment * currentStep),
        totalEngagements
      );
      setAnimatedEngagements(nextValue);
      
      if (currentStep >= steps) {
        setAnimatedEngagements(totalEngagements);
        engagementsRef.current = totalEngagements;
        clearInterval(timer);
      }
    }, stepDuration);

    return () => clearInterval(timer);
  }, [totalEngagements]);

  // Animate counter for high priority projects
  useEffect(() => {
    const duration = 1000; // 1 second
    const steps = 30;
    const increment = (highPriorityProjects - highPriorityRef.current) / steps;
    const stepDuration = duration / steps;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      const nextValue = Math.min(
        Math.round(highPriorityRef.current + increment * currentStep),
        highPriorityProjects
      );
      setAnimatedHighPriority(nextValue);
      
      if (currentStep >= steps) {
        setAnimatedHighPriority(highPriorityProjects);
        highPriorityRef.current = highPriorityProjects;
        clearInterval(timer);
      }
    }, stepDuration);

    return () => clearInterval(timer);
  }, [highPriorityProjects]);
  
  // Debug logging
  useEffect(() => {
    console.log('📊 Dashboard metrics update:', {
      totalProjects,
      totalEngagements,
      allEngagements: engagements.length,
      filteredEngagements: filteredEngagements.length,
      locationFilter: mainLocationFilter
    });
  }, [totalProjects, totalEngagements, engagements.length, filteredEngagements.length, mainLocationFilter]);

  // Navigation helper function
  const navigateToProjects = (filters: {
    status?: string;
    businessSegment?: string;
    deploymentLikelihood?: string;
    businessImpact?: string;
    location?: string;
  }) => {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.businessSegment) params.append('businessSegment', filters.businessSegment);
    if (filters.deploymentLikelihood) params.append('deploymentLikelihood', filters.deploymentLikelihood);
    if (filters.businessImpact) params.append('businessImpact', filters.businessImpact);
    if (filters.location) params.append('location', filters.location);
    // Preserve main location filter if no location filter is provided
    if (!filters.location && mainLocationFilter !== 'all') {
      params.append('location', mainLocationFilter);
    }
    navigate(`/projects?${params.toString()}`);
  };

  // Projects by Business Unit and Status
  const projectsByBUAndStatus = allFilteredProjects.reduce((acc, project) => {
    const bu = project.businessSegment || 'Other';
    const status = project.status || 'Unknown';
    if (!acc[bu]) acc[bu] = {};
    acc[bu][status] = (acc[bu][status] || 0) + 1;
    return acc;
  }, {} as Record<string, Record<string, number>>);

  // Prepare data for stacked bar chart (BU x Status)
  const buStatusData = Object.entries(projectsByBUAndStatus).map(([bu, statuses]) => {
    const result: any = { 
      bu: bu.length > 20 ? bu.substring(0, 20) + '...' : bu,
      fullBu: bu  // Store full BU name for navigation
    };
    Object.entries(statuses).forEach(([status, count]) => {
      result[status] = count;
    });
    return result;
  });

  // Get unique statuses for chart
  const uniqueStatuses = Array.from(new Set(allFilteredProjects.map(p => p.status))).filter(Boolean);
  const statusColors = uniqueStatuses.reduce((acc, status, idx) => {
    acc[status] = COLORS.chart[idx % COLORS.chart.length];
    return acc;
  }, {} as Record<string, string>);

  // Status distribution - using consistent color coding
  const statusData = allFilteredProjects.reduce((acc, project) => {
    acc[project.status] = (acc[project.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const statusHorizontalBarData = Object.entries(statusData)
    .map(([status, count]) => ({
      name: status,
      value: count,
      color: statusColors[status] || COLORS.primary
    }))
    .sort((a, b) => b.value - a.value);

  // Engagement data (using filtered engagements)
  const internalEngagements = filteredEngagements.filter(e => e.engagementType === 'internal').length;
  const externalEngagements = filteredEngagements.filter(e => e.engagementType === 'external').length;
  // Calculate additional metrics for summary cards
  const inProgressProjects = allFilteredProjects.filter(p => [
    'Commercial Discussion Underway',
    'Deployment Ongoing',
    'Ideation to be done',
    'Scope in discussion',
    'POC to begin soon',
    'POC ongoing',
    'Product development ongoing',
    'Startups evaluation by Innovex in progress'
  ].includes(p.status)).length;
  
  const completedProjects = allFilteredProjects.filter(p => p.status === 'Scaled Deployment').length;
  const onHoldProjects = allFilteredProjects.filter(p => [
    'On Hold - Awaiting Business Inputs',
    'On Hold - BU awaiting leadership go-ahead'
  ].includes(p.status)).length;


  // Business Impact distribution
  const businessImpactData = allFilteredProjects.reduce((acc, project) => {
    const impact = project.businessImpact || 'Not Specified';
    acc[impact] = (acc[impact] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const impactData = Object.entries(businessImpactData)
    .map(([name, value]) => ({ name, value }))
    .filter(item => item.value > 0);
// Startup vs No of Projects (Treemap)
const startupTreemapData = React.useMemo(() => {
  return allFilteredProjects.reduce((acc: any[], project) => {
    const startup = project.startupName || 'Unknown';
    const found = acc.find(item => item.name === startup);
    const stage = project.startupStage || 'N/A';

    if (found) {
      found.value += 1;
    } else {
      acc.push({
        name: startup,
        value: 1,
        stage: stage,
      });
    }

    return acc;
  }, []);
}, [allFilteredProjects]);

const STAGE_COLORS: Record<string, string> = {
  'Idea': '#60A5FA',          
  'MVP': '#8B5CF6',           
  'Early Stage': '#EF4444',   
  'Growth Stage': '#16A34A', 
  'Scale-up': '#FB923C',      
  'Mature': '#2563EB',        
  'N/A': '#64748B',           
  //
};
const DEFAULT_STAGE_COLOR = '#FB923C'; 
const normalizeStage = (stage?: string) => {
  if (!stage) return 'N/A';
  return stage
    .toLowerCase()
    .replace('-', ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
};

const getColorByStage = (stage?: string) => {
  const normalized = normalizeStage(stage);
  return STAGE_COLORS[normalized] || DEFAULT_STAGE_COLOR;
};

// Custom tooltip for Treemap showing startup name and project count
const TreemapTooltip = ({ active, payload }: any) => {
  if (!active || !payload || !payload.length) return null;
  const node = payload[0].payload || payload[0];
  const name = node.name ?? node.data?.name ?? 'Unknown';
  const value = node.value ?? node.data?.value ?? 0;

  return (
    <div style={{
      backgroundColor: 'white',
      border: '1px solid #e5e7eb',
      borderRadius: 6,
      padding: '6px 8px',
      fontSize: 11,
      boxShadow: '0 2px 6px rgba(0,0,0,0.06)'
    }}>
      <div style={{color: '#374151' }}>{name}</div>
      <div style={{ color: '#374151' }}>{value} project{value === 1 ? '' : 's'}</div>
    </div>
  );
};

const TreemapContent = (props: any) => {
  const { x, y, width, height, name, value, stage } = props;
  const navigate = useNavigate();

  if (width < 60 || height < 45) return null;

  const fillColor = getColorByStage(stage);

  return (
    <g
      onClick={() => {
        navigate(`/startups/${encodeURIComponent(name)}`);
      }}
      style={{ cursor: 'pointer' }}
    >
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={12}
        ry={12}
        fill={fillColor}
        stroke="#fff"
        strokeWidth={2}
      />

      <text x={x + 10}
        y={y + 18}
        fill="#FFFFFF"
        fontSize={12}
        fontWeight={600}
        style={{
          fontFamily: 'Inter, system-ui, sans-serif',
          textShadow: '0 1px 2px rgba(0,0,0,0.35)',
        }}>
        {name}
      </text>

      <text x={x + 10}
        y={y + 36}
        fill="rgba(255,255,255,0.9)"
        fontSize={11}
        fontWeight={500}
        style={{
          fontFamily: 'Inter, system-ui, sans-serif',
          textShadow: '0 1px 2px rgba(0,0,0,0.3)',
        }}>
        {value} projects
      </text>

      <text x={x + 10}
        y={y + 52}
        fill="rgba(255,255,255,0.85)"
        fontSize={10}
        fontWeight={500}
        style={{
          fontFamily: 'Inter, system-ui, sans-serif',
          textShadow: '0 1px 2px rgba(0,0,0,0.3)',
        }}>
        {stage || 'N/A'}
      </text>
    </g>
  );
};
const [filteredData, setFilteredData] = useState(startupTreemapData);

// Keep filteredData in sync with source data when no filters are active
useEffect(() => {
  if (selectedStage === 'all' && selectedTech === 'all') {
    setFilteredData(startupTreemapData);
  }
}, [startupTreemapData, selectedStage, selectedTech]);
const stages = [
  "all",
  "idea",
  "mvp",
  "early stage",
  "growth stage",
  "scale-up",
  "mature",
  "n/a",
];

const StageFilter = () => (
   <Select
    value={selectedStage}
    onValueChange={(value) => setSelectedStage(value)}
  >
    <SelectTrigger className="w-[140px] h-8 text-xs">
      <SelectValue placeholder="Stage" />
    </SelectTrigger>

    <SelectContent>
      {stages.map(stage => (
        <SelectItem key={stage} value={stage}>
          {stage.toUpperCase()}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);
const techs = ["all", "ai", "iot"];

const TechFilter = () => (
  <Select
    value={selectedTech}
    onValueChange={(value) => setSelectedTech(value)}
  >
    <SelectTrigger className="w-[120px] h-8 text-xs">
      <SelectValue placeholder="Technology" />
    </SelectTrigger>

    <SelectContent>
      {techs.map(tech => (
        <SelectItem key={tech} value={tech}>
          {tech.toUpperCase()}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);
const applyFilters = () => {
  // If both filters are defaults, show all startups
  if (selectedStage === 'all' && selectedTech === 'all') {
    setFilteredData(startupTreemapData);
    return;
  }

  const filtered = startupTreemapData.filter(item => {
    const itemStage = (item.stage || '').toString().toLowerCase();
    const itemTech = (item.technology || '').toString().toLowerCase();

    const stageMatch = selectedStage === 'all' || itemStage === selectedStage.toLowerCase();
    const techMatch = selectedTech === 'all' || itemTech === selectedTech.toLowerCase();

    // Use AND so both filters are applied when set
    return stageMatch && techMatch;
  });

  setFilteredData(filtered);
};

const StageLegend = () => {
  return (
    <div className="border-t pt-3">
  <div className="flex flex-wrap gap-3">
    {Object.entries(STAGE_COLORS).map(([stage, color]) => (
      <div
        key={stage}
        className="flex items-center gap-2 p-1 rounded hover:bg-gray-50 cursor-pointer"
      >
        <span
          className="w-3 h-3 rounded-full flex-shrink-0"
          style={{ backgroundColor: color }}
        />
        <span className="text-gray-700 text-xs font-medium">{stage}</span>
      </div>
    ))}
  </div>
</div>
  );
};
const getScalabilityData = (
  projects: any[],
  type: "technical" | "operational" | "integration"
) => {
  const count = { High: 0, Medium: 0, Low: 0 };

  const getValue = (p: any) => {
  // Now that scalabilityScore is included, access it directly
  // Try multiple likely locations/shapes for scalability data
  const candidates: any[] = [];
  // canonical
  candidates.push(p?.scalabilityScore?.[type]);
  // snake_case
  candidates.push(p?.scalability_score?.[type]);
  // older field names
  candidates.push(p?.scalability?.[type]);
  candidates.push(p?.[`scalability${type.charAt(0).toUpperCase() + type.slice(1)}`]);
  candidates.push(p?.[`${type}ScalabilityScore`]);
  // nested under data/attributes (GraphQL/other shapes)
  candidates.push(p?.data?.scalabilityScore?.[type]);
  candidates.push(p?.attributes?.scalabilityScore?.[type]);
  // direct string/object fields
  candidates.push(p?.scalabilityScore);
  candidates.push(p?.scalability);
  candidates.push(p?.scalability_score);

  // If any candidate is a JSON string, try parse
  const normalize = (raw: any) => {
    if (raw == null || raw === '') return undefined;
    if (typeof raw === 'string') {
      // try JSON
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          // prefer parsed[type] or parsed.scalabilityScore
          return parsed[type] ?? parsed?.scalabilityScore?.[type] ?? parsed?.scalability?.[type] ?? raw;
        }
      } catch {}
      return raw;
    }
    if (typeof raw === 'object') return raw;
    return raw;
  };

  let raw: any = undefined;
  for (const c of candidates) {
    const n = normalize(c);
    if (n !== undefined && n !== null && !(typeof n === 'string' && n.trim() === '')) {
      raw = n;
      break;
    }
  }

  console.log(`🔍 Scalability for project ${p?.id}, type ${type}:`, raw);

  if (raw == null || raw === '') return undefined;

  // If raw is object, try to extract by type
  if (typeof raw === 'object') {
    const v = raw[type] ?? raw?.[`${type}s`] ?? raw?.[`${type}Score`] ?? raw?.technical ?? raw?.operational ?? raw?.integration;
    if (v != null) raw = v;
  }

  // numeric score
  if (typeof raw === 'number') {
    if (raw >= 75) return 'High';
    if (raw >= 40) return 'Medium';
    return 'Low';
  }
  const str = String(raw).trim().toLowerCase();
  if (str === 'n/a' || str === 'na' || str === 'unknown' || str === 'null') return undefined;

  // Try to extract numeric value from strings like "80", "80%", "3/5", "High (80)"
  const numMatch = str.match(/(\d{1,3})(?=%)?/);
  if (numMatch) {
    const n = Number(numMatch[1]);
    if (!Number.isNaN(n)) {
      if (n >= 75) return 'High';
      if (n >= 40) return 'Medium';
      return 'Low';
    }
  }

  if (str.includes('high')) return 'High';
  if (str.includes('medium') || str.includes('med')) return 'Medium';
  if (str.includes('low')) return 'Low';

  // Last resort: single-char grades (A/B/C) or words
  if (/^a$/i.test(str)) return 'High';
  if (/^b$/i.test(str)) return 'Medium';
  if (/^c$/i.test(str)) return 'Low';

  console.log('⚠️ Unrecognized scalability value for project', p?.id, 'type', type, 'raw:', raw);
  return undefined;
};

  projects.forEach((p) => {
    const value = getValue(p);
    if (value === 'High') count.High++;
    else if (value === 'Medium') count.Medium++;
    else if (value === 'Low') count.Low++;
  });

  console.log(`📊 Scalability counts for ${type}:`, count); // Debug log

  return [
    { name: 'High', value: count.High, color: '#16A34A' },
    { name: 'Medium', value: count.Medium, color: '#FB923C' },
    { name: 'Low', value: count.Low, color: '#EF4444' },
  ];
};


const scalabilityPieData = React.useMemo(() => getScalabilityData(allFilteredProjects, selectedScalability), [allFilteredProjects, selectedScalability]);
const scalabilityTotal = React.useMemo(() => scalabilityPieData.reduce((s, d) => s + (d.value || 0), 0), [scalabilityPieData]);



  return (
    <Layout>
      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
      <div className="w-full h-screen flex flex-col bg-white">
        {/* Compact Header */}
        <div className="flex-shrink-0 px-4 py-3 border-b border-gray-200 bg-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
  <Home className="w-8 h-10 text-gray-500" /> {/* icon before text */}
  Dashboard
</h1>
            <Select value={mainLocationFilter} onValueChange={setMainLocationFilter}>
              <SelectTrigger className="w-36 h-8 text-xs border-gray-300">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                <SelectItem value="Energy">Energy</SelectItem>
                <SelectItem value="Delhi">Delhi</SelectItem>
                <SelectItem value="Hyderabad">Hyderabad</SelectItem>
              </SelectContent>
            </Select>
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

        {/* Scrollable Main Content */}
        <div className="flex-1 overflow-y-auto hide-scrollbar bg-gray-50">
          <div className="p-4 space-y-4">
            {/* Summary Cards Row - Compact KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Card
  onClick={() => navigateToProjects({})}
  className="
    group relative overflow-hidden cursor-pointer
    border border-gray-200
    bg-white
    shadow-sm
    transition-all duration-300
    hover:shadow-lg hover:-translate-y-0.5
    hover:bg-blue-50/40
  "
>
  {/* Accent bar */}
  <div className="absolute left-0 top-0 h-full w-1 bg-blue-600" />

  <CardContent className="p-4">
    <div className="flex items-center justify-between">
      
      {/* Left content */}
      <div>
        <p className="text-xs text-gray-500 mb-1 tracking-wide uppercase">
          Total Projects
        </p>

        <div className="flex items-end gap-2">
          <p className="text-3xl font-bold text-gray-900">
            {animatedProjects}
          </p>
        </div>

        <p className="text-xs text-gray-400 mt-1">
          Across all business units
        </p>
      </div>

      {/* Icon */}
      <div className="p-3 rounded-xl bg-blue-100 transition-transform duration-300
        group-hover:scale-110">
        <Folders className="w-7 h-7 text-blue-600" />
      </div>
    </div>
  </CardContent>
</Card>

<Card
  onClick={() => navigateToProjects({ deploymentLikelihood: "High" })}
  className="
    group relative overflow-hidden cursor-pointer
    border border-orange-200
    bg-white
    shadow-sm
    transition-all duration-300
    hover:shadow-lg hover:-translate-y-0.5
    hover:bg-orange-50/40
  "
>
  {/* Accent bar */}
  <div className="absolute left-0 top-0 h-full w-1 bg-orange-500" />

  <CardContent className="p-4">
    <div className="flex items-center justify-between">

      {/* Left */}
      <div>
        <p className="text-xs text-gray-500 mb-1 tracking-wide uppercase">
          High Priority
        </p>

        <div className="flex items-end gap-2">
          <p className="text-3xl font-bold text-orange-600">
            {animatedHighPriority}
          </p>
        </div>
        <p className="text-xs text-gray-400 mt-1">
          Requires immediate focus
        </p>
      </div>

      {/* Icon */}
      <div className="
        p-3 rounded-xl
        bg-orange-100
        transition-transform duration-300
        group-hover:scale-110
      ">
        <Star className="w-7 h-7 text-orange-600 fill-orange-600" />
      </div>
    </div>
  </CardContent>
</Card>

              <Card
  onClick={() => {
    const params = new URLSearchParams();
    if (mainLocationFilter && mainLocationFilter !== "all") {
      params.append("location", mainLocationFilter);
    }
    navigate(`/engagements?${params.toString()}`);
  }}
  className="
    group relative overflow-hidden cursor-pointer
    border border-purple-200
    bg-white
    shadow-sm
    transition-all duration-300
    hover:shadow-lg hover:-translate-y-0.5
    hover:bg-purple-50/40
  "
>
  {/* Accent bar */}
  <div className="
    absolute left-0 top-0 h-full w-1
    bg-purple-500
    transition-colors duration-300
    group-hover:bg-purple-600
  " />

  <CardContent className="p-4">
    <div className="flex items-center justify-between">

      {/* Left content */}
      <div>
        <p className="text-xs text-gray-500 mb-1 tracking-wide uppercase">
          Engagements
        </p>

        <div className="flex items-end gap-2">
          <p className="text-3xl font-bold text-purple-600">
            {loadingEngagements ? "..." : animatedEngagements}
          </p>
        </div>

        <p className="text-xs text-gray-400 mt-1">
          Scheduled & active meetings
        </p>
      </div>

      {/* Icon */}
      <div className="
        p-3 rounded-xl
        bg-purple-100
        transition-all duration-300
        group-hover:bg-purple-200
        group-hover:scale-110
      ">
        <Calendar className="w-7 h-7 text-purple-600" />
      </div>
    </div>
  </CardContent>
</Card>
              <Card
  onClick={() => navigateToProjects({ status: "Scaled Deployment" })}
  className="
    group relative overflow-hidden cursor-pointer
    border border-green-200
    bg-white
    shadow-sm
    transition-all duration-300
    hover:shadow-lg hover:-translate-y-0.5
    hover:bg-green-50/40
  "
>
  {/* Accent bar */}
  <div className="
    absolute left-0 top-0 h-full w-1
    bg-green-500
    transition-colors duration-300
    group-hover:bg-green-600
  " />

  <CardContent className="p-4">
    <div className="flex items-center justify-between">

      {/* Left content */}
      <div>
        <p className="text-xs text-gray-500 mb-1 tracking-wide uppercase">
          Completed
        </p>

        <div className="flex items-end gap-2">
          <p className="text-3xl font-bold text-green-600">
            {completedProjects}
          </p>
        </div>

        <p className="text-xs text-gray-400 mt-1">
          Successfully deployed projects
        </p>
      </div>

      {/* Icon */}
      <div className="
        p-3 rounded-xl
        bg-green-100
        transition-all duration-300
        group-hover:bg-green-200
        group-hover:scale-110
      ">
        <TrendingUp className="w-7 h-7 text-green-600" />
      </div>
    </div>
  </CardContent>
</Card>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
  <Card className="lg:col-span-2 border border-gray-200 shadow-sm">
    <CardHeader className="px-4 py-2 border-b border-gray-200 bg-white">
  {/* Title text next to icon */}
  <CardTitle className="text-sm font-semibold text-gray-800 m-0">
    Projects by Business Unit & Status
  </CardTitle>
</CardHeader>
    <CardContent className="p-4 bg-gradient-to-b from-gray-50/50 to-white">
      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart
          data={buStatusData}
  margin={{ top: 20, right: 10, left: 0, bottom: 50 }}
  barCategoryGap="20%"
  barGap={4}
          onClick={(data) => {
            if (data && data.activePayload && data.activePayload.length > 0) {
              const buData = data.activePayload[0].payload;
              const fullBuName = buData.fullBu || buData.bu;

              if (fullBuName) {
                navigateToProjects({
                  businessSegment: fullBuName.replace("...", "")
                });
              }
            }
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false}/>

          <XAxis
            dataKey="bu"
  angle={-35}
  textAnchor="end"
  height={60}
  tick={{ fill: "#6b7280", fontSize: 10 }}
  label={{
    value: "Business Unit and Status",
    position: "bottom",
    offset: 40,
    fill: "#374151", // dark gray
    style: { fontSize: 12, fontWeight: 600 },
  }}
          />

          <YAxis tick={{ fill: "#6b7280", fontSize: 10 }}
          label={{
    value: "Number of Projects",
    angle: -90,
    position: "insideMiddle",
    offset: 100,
    fill: "#374151",
    style: { fontSize: 12, fontWeight: 600 },
  }} />

          <Tooltip
  contentStyle={{
    backgroundColor: "white",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    fontSize: "12px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.08)"
  }}
  formatter={(value, name) => [`${value} projects`, name]}
/>
          {uniqueStatuses.map((status, idx) => (
           <Bar
      key={status}
      dataKey={status}
      stackId="a"
      fill={statusColors[status] || COLORS.chart[idx]}
      barSize={36}
      onClick={() => navigateToProjects({ status })}
      style={{ cursor: "pointer", transition: "opacity 0.5s" }}
    >
      {/* Only add LabelList for the top bar to show total */}
      {idx === uniqueStatuses.length - 1 && (
        <LabelList
          dataKey={(entry) =>
            uniqueStatuses.reduce((sum, s) => sum + (entry[s] || 0), 0)
          }
          position="top"
          formatter={(value) => `${value}`} // optional formatting
        />
      )}
    </Bar>
  ))}
        </ComposedChart>
      </ResponsiveContainer>
    </CardContent>
  </Card>
</div>


<div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
  {/* Left Card: Donut Chart + Legend */}
  <Card className="border border-gray-200 shadow-sm h-[260px]"> {/* reduced height */}
    <CardHeader className="px-3 py-1 border-b border-gray-200 bg-white">
      <CardTitle className="text-sm font-semibold text-gray-800">
        Status
      </CardTitle>
    </CardHeader>

    <CardContent className="p-2 flex items-start h-[200px] gap-2">
      {/* Donut Chart */}
      <div className="w-1/2 -ml-8 mt-4 h-full flex items-center justify-center"> {/* smaller chart */}
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={statusHorizontalBarData}
              cx="50%"
              cy="50%"
              innerRadius={48}  
              outerRadius={75}   
              paddingAngle={2}
              dataKey="value"
              onClick={(data: any) => {
                if (data?.name) {
                  navigateToProjects({ status: data.name });
                }
              }}
            >
              {statusHorizontalBarData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={ATTRACTIVE_COLORS[index % ATTRACTIVE_COLORS.length]}
                  style={{ cursor: 'pointer' }}
                />
              ))}
            </Pie>

            <text
              x="50%"
              y="50%"
              textAnchor="middle"
              dominantBaseline="middle"
              className="font-bold fill-gray-800 text-sm"
            >
              Total
              <tspan x="50%" dy="1.3em" className="text-indigo-600 text-base">
                {totalProjects}
              </tspan>
            </text>
            <Tooltip
  cursor={{ fill: 'rgba(0,0,0,0.04)' }}
  contentStyle={{
    backgroundColor: 'white',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '12px',
    boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
  }}
  formatter={(value: number, name: string) => [
    `${value} projects`,
    name,
  ]}
/>
          </PieChart>
        </ResponsiveContainer>
      </div>

     {/* Legend */}
<div className="w-1/2 -ml-8 mt-4 grid grid-cols-2 gap-x-10 gap-y-2 text-xs">
  {statusHorizontalBarData.map((entry, index) => (
    <div
      key={index}
      className="flex justify-between items-center cursor-pointer hover:bg-gray-50 px-1 py-0.5 rounded-md"
      onClick={() => navigateToProjects({ status: entry.name })}
    >
      <div className="flex items-center gap-2 min-w-0">
        <span
          className="w-3 h-3 rounded-full flex-shrink-0"
          style={{
            backgroundColor:
              ATTRACTIVE_COLORS[index % ATTRACTIVE_COLORS.length],
          }}
        />
        <span className="text-gray-700 break-words min-w-0">
          {entry.name}
        </span>
      </div>
      <span className="font-semibold text-gray-900 ml-1">
        {entry.value}
      </span>
    </div>
  ))}
</div>
    </CardContent>
  </Card> 
  {/* Right Card */}
  {/* Scalability Pie Chart Card */}
<Card className="border border-gray-200 shadow-sm h-[260px]">
  <CardHeader className="px-3 py-2 border-b border-gray-200 bg-white">
  <CardTitle className="text-sm font-semibold text-gray-800">
    Scalability Assessment
  </CardTitle>

  {/* Button filter */}
  <div className="mt-2 flex gap-2">
    {['technical', 'operational', 'integration'].map((type) => (
      <button
        key={type}
        onClick={() => setSelectedScalability(type as "technical" | "operational" | "integration")}
        className={`px-3 py-1 text-xs rounded ${
          selectedScalability === type
            ? 'bg-indigo-600 text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
        }`}
      >
        {type.charAt(0).toUpperCase() + type.slice(1)}
      </button>
    ))}
  </div>
</CardHeader>


  <CardContent className="p-2 flex items-start h-[200px] gap-2">
    <div className="w-1/2 -ml-8 h-full flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={scalabilityPieData}
            cx="50%"
            cy="50%"
            innerRadius={0}
            outerRadius={75}
            paddingAngle={2}
            dataKey="value"
          >
            {scalabilityPieData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} style={{ cursor: 'pointer' }} />
            ))}
          </Pie>
          <Tooltip
            cursor={{ fill: 'rgba(0,0,0,0.04)' }}
            contentStyle={{
              backgroundColor: 'white',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              fontSize: '12px',
              boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
            }}
            formatter={(value: number, name: string) => [`${value} projects`, name]}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>

    {/* Legend */}
    <div className="w-1/3 -ml-8 mt-4 grid grid-cols-1 gap-y-2 text-xs">
      {scalabilityPieData.map((entry) => (
        <div
          key={entry.name}
          className="flex items-center gap-2 p-1 rounded hover:bg-gray-50 cursor-pointer"
        >
          <span
            className="w-3 h-3 rounded-full flex-shrink-0"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-gray-700 font-medium">{entry.name}</span>
          <span className="text-gray-500 ml-auto">{entry.value}</span>
        </div>
      ))}
    </div>
  </CardContent>
</Card>
</div>

<Card className="lg:col-span-2 border border-gray-200 shadow-sm">
  <CardHeader className="px-4 py-2 border-b border-gray-200 bg-white">
    <CardTitle className="text-sm font-semibold text-gray-800">
      Projects by Startup
    </CardTitle>
    <div className="flex items-center gap-2">
      <StageFilter />
      <TechFilter />
      <Button size="sm" 
      onClick={applyFilters} 
      className="h-8 bg-white text-black border border-gray-300 hover:bg-gray-50">
        Apply
      </Button>

    </div>
</CardHeader>

  <CardContent className="p-4 space-y-4">
    {/* Treemap */}
    <div className="w-full h-80 rounded-lg border border-gray-200 p-2 shadow-sm bg-gradient-to-br from-white to-gray-50">
    <ResponsiveContainer width="100%" height={320}>
      <Treemap
        data={filteredData}
        dataKey="value"
        stroke="#fff"
        fill="#FFFFFF"
        content={<TreemapContent />}
        isAnimationActive={false}
      >
        <Tooltip
          content={<TreemapTooltip />}
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #e5e7eb',
            borderRadius: '6px',
            fontSize: '12px',
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
          }}
        />
      </Treemap>
    </ResponsiveContainer>
    </div>

    {/* Stage Legend */}
<div className="border-t pt-3">
  <p className="text-xs font-semibold text-gray-600 mb-2">Startup Stages</p>
  
  <div className="flex flex-wrap gap-3">
    {/* Wrap existing StageLegend with some padding and hover effects */}
    <StageLegend />
  </div>
</div>
  </CardContent>
</Card>

          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
