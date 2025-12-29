//Dashboard
import * as React from 'react';
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useProjects, Project } from '../contexts/ProjectContext';
import Layout from './Layout';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Building2, Calendar, TrendingUp, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, ComposedChart,
  Treemap
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  chart: ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899', '#6366f1']
};

const Dashboard = () => {
  const { user } = useAuth();
  const { projects } = useProjects();
  const navigate = useNavigate();
  const [mainLocationFilter, setMainLocationFilter] = useState('all');
  const [engagements, setEngagements] = useState<Engagement[]>([]);
  const [filteredEngagements, setFilteredEngagements] = useState<Engagement[]>([]);
  const [loadingEngagements, setLoadingEngagements] = useState(true);
  const [allFilteredProjects, setAllFilteredProjects] = useState<Project[]>([]);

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

  // Engagement by month (last 6 months)
  const engagementByMonth = filteredEngagements.reduce((acc, engagement) => {
    const date = new Date(engagement.date);
    if (!isNaN(date.getTime())) {
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (!acc[monthKey]) {
        acc[monthKey] = { internal: 0, external: 0, month: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) };
      }
      if (engagement.engagementType === 'internal') {
        acc[monthKey].internal++;
      } else {
        acc[monthKey].external++;
      }
    }
    return acc;
  }, {} as Record<string, { internal: number; external: number; month: string }>);

  const engagementTrendData = Object.entries(engagementByMonth)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([_, data]) => data);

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

  // Deployment likelihood distribution
  const deploymentLikelihoodData = allFilteredProjects.reduce((acc, project) => {
    const likelihood = project.deploymentLikelihood || 'Not Specified';
    acc[likelihood] = (acc[likelihood] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const deploymentData = Object.entries(deploymentLikelihoodData)
    .map(([name, value]) => ({ name, value }))
    .filter(item => item.value > 0);

  // Business Impact distribution
  const businessImpactData = allFilteredProjects.reduce((acc, project) => {
    const impact = project.businessImpact || 'Not Specified';
    acc[impact] = (acc[impact] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const impactData = Object.entries(businessImpactData)
    .map(([name, value]) => ({ name, value }))
    .filter(item => item.value > 0);
  // Startup vs No of Projects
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
  'Idea': '#3b82f6',          // blue
  'MVP': '#8b5cf6',           // purple
  'Early Stage': '#10b981',   // green
  'Growth Stage': '#f59e0b',  // amber
  'Scale-up': '#ef4444',      // red
  'Mature': '#06b6d4',        // cyan
  'N/A': '#ef4444',           // pink
  //#ec4899
};
const DEFAULT_STAGE_COLOR = '#CBD5E1'; // light gray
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

const TreemapContent = (props: any) => {
  const { x, y, width, height, name, value, stage } = props;

  if (width < 60 || height < 45) return null;

  const fillColor = getColorByStage(stage);

  return (
    <g>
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

      <text x={x + 8} y={y + 18} fill="#fff" fontSize={11} fontWeight={600}>
        {name}
      </text>

      <text x={x + 8} y={y + 34} fill="#E5E7EB" fontSize={10}>
        {value} projects
      </text>

      <text x={x + 8} y={y + 48} fill="#F9FAFB" fontSize={9}>
        {stage || 'N/A'}
      </text>
    </g>
  );
};


const StageLegend = () => {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
      {Object.entries(STAGE_COLORS).map(([stage, color]) => (
        <div key={stage} className="flex items-center gap-2">
          <span
            className="w-3 h-3 rounded"
            style={{ backgroundColor: color }}
          />
          <span className="text-gray-700">{stage}</span>
        </div>
      ))}
    </div>
  );
};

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
            <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>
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
                className="h-8 px-3 text-xs bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="w-3 h-3 mr-1" />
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
              <Card className="border border-gray-200 shadow-sm cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigateToProjects({})}>
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Total Projects</p>
                      <p className="text-2xl font-bold text-gray-900">{animatedProjects}</p>
                    </div>
                    <Building2 className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border border-gray-200 shadow-sm cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigateToProjects({ deploymentLikelihood: 'High' })}>
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">High Priority</p>
                      <p className="text-2xl font-bold text-orange-600">{animatedHighPriority}</p>
                    </div>
                    <Star className="w-8 h-8 text-orange-600 fill-orange-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border border-gray-200 shadow-sm cursor-pointer hover:shadow-md transition-shadow" onClick={() => {
                const params = new URLSearchParams();
                if (mainLocationFilter && mainLocationFilter !== 'all') {
                  params.append('location', mainLocationFilter);
                }
                navigate(`/engagements?${params.toString()}`);
              }}>
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Engagements</p>
                      <p className="text-2xl font-bold text-purple-600">
                        {loadingEngagements ? '...' : animatedEngagements}
                      </p>
                    </div>
                    <Calendar className="w-8 h-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border border-gray-200 shadow-sm cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigateToProjects({ status: 'Scaled Deployment' })}>
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Completed</p>
                      <p className="text-2xl font-bold text-green-600">{completedProjects}</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
  <Card className="lg:col-span-2 border border-gray-200 shadow-sm">
    <CardHeader className="px-4 py-2 border-b border-gray-200 bg-white">
      <CardTitle className="text-sm font-semibold text-gray-800">
        Projects by Business Unit & Status
      </CardTitle>
    </CardHeader>

    <CardContent className="p-4">
      <ResponsiveContainer width="100%" height={320}>
        <ComposedChart
          data={buStatusData}
          margin={{ top: 10, right: 10, left: 0, bottom: 50 }}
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
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />

          <XAxis
            dataKey="bu"
            angle={-45}
            textAnchor="end"
            height={50}
            tick={{ fill: "#6b7280", fontSize: 9 }}
          />

          <YAxis tick={{ fill: "#6b7280", fontSize: 9 }} />

          <Tooltip
            contentStyle={{
              backgroundColor: "white",
              border: "1px solid #e5e7eb",
              borderRadius: "6px",
              fontSize: "11px"
            }}
            formatter={(value, name) => [`${value} projects`, name]}
          />

          {uniqueStatuses.map((status, idx) => (
            <Bar
              key={status}
              dataKey={status}
              stackId="a"
              fill={statusColors[status] || COLORS.chart[idx]}
              onClick={() => navigateToProjects({ status })}
              style={{ cursor: "pointer" }}
            />
          ))}
        </ComposedChart>
      </ResponsiveContainer>
    </CardContent>
  </Card>
</div>


            <Card className="border border-gray-200 shadow-sm h-full">
  <CardHeader className="px-4 py-2 border-b border-gray-200 bg-white">
    <CardTitle className="text-sm font-semibold text-gray-800">
      Status
    </CardTitle>
  </CardHeader>

  <CardContent className="p-3">
    <div className="flex flex-col md:flex-row items-center gap-4">
      
      {/* Donut Chart */}
      <div className="w-full md:w-2/3 h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={statusHorizontalBarData}
              cx="40%"
              cy="50%"
              innerRadius={50}
              outerRadius={80}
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
                  fill={entry.color}
                  style={{ cursor: 'pointer' }}
                />
              ))}
            </Pie>

            <text
              x="40%"
              y="50%"
              textAnchor="middle"
              dominantBaseline="middle"
              className="text-sm font-bold fill-gray-700"
            >
              Total
              <tspan x="40%" dy="1.2em" className="text-base">
                {totalProjects}
              </tspan>
            </text>

            <Tooltip
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '6px',
                fontSize: '11px',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>


      {/* Legend */}
      <div className="w-full md:w-1/3 pl-2 -ml-20 space-y-1 max-h-[220px] overflow-y-auto hide-scrollbar">
        {statusHorizontalBarData.map((entry, index) => (
          <div
            key={index}
            className="flex items-center justify-start text-xs cursor-pointer hover:bg-gray-50 p-1 rounded"
            onClick={() => navigateToProjects({ status: entry.name })}
          >
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-gray-700 truncate max-w-[120px]">
                {entry.name}
              </span>
            </div>
            <span className="ml-auto min-w-[30px] text-right font-semibold text-gray-900">
              {entry.value}
            </span>
          </div>
        ))}
      </div>

    </div>
  </CardContent>
</Card>
<Card className="lg:col-span-2 border border-gray-200 shadow-sm">
  <CardHeader className="px-4 py-2 border-b border-gray-200 bg-white">
    <CardTitle className="text-sm font-semibold text-gray-800">
      Projects by Startup
    </CardTitle>
  </CardHeader>

  <CardContent className="p-4 space-y-4">
    
    {/* Treemap */}
    <ResponsiveContainer width="100%" height={320}>
      <Treemap
        data={startupTreemapData}
        dataKey="value"
        stroke="#fff"
        content={<TreemapContent />}
      />
    </ResponsiveContainer>

    {/* Stage Legend */}
    <div className="border-t pt-3">
      <p className="text-xs font-semibold text-gray-600 mb-2">
        Startup Stage
      </p>
      <StageLegend />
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
