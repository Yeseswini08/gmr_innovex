import * as React from 'react';
import { Project } from '../contexts/ProjectContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Target, Clock, AlertTriangle } from 'lucide-react';

interface KPIDashboardProps {
  projects: Project[];
}

const COLORS = ['#2563eb', '#059669', '#d97706', '#dc2626', '#7c3aed', '#db2777', '#0891b2', '#4f46e5'];

const KPIDashboard: React.FC<KPIDashboardProps> = ({ projects }) => {
  const totalProjects = projects.length;
  const activeProjects = projects.filter(p => !['Completed', 'On Hold'].includes(p.status)).length;
  const highPriorityProjects = projects.filter(p => p.deploymentLikelihood === 'High').length;
  const avgKPI = Math.round(
    projects.reduce((acc, p) => 
      acc + (p.kpis.operationalEfficiency + p.kpis.userExperience + p.kpis.complianceSafety) / 3, 0
    ) / totalProjects
  );

  // Status distribution data
  const statusData = projects.reduce((acc, project) => {
    acc[project.status] = (acc[project.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(statusData).map(([status, count]) => ({
    name: status,
    value: count
  }));

  // Business segment data
  const segmentData = projects.reduce((acc, project) => {
    acc[project.businessSegment] = (acc[project.businessSegment] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const barData = Object.entries(segmentData).map(([segment, count]) => ({
    segment,
    count
  }));

  // Deployment likelihood data
  const likelihoodData = [
    { name: 'High', value: projects.filter(p => p.deploymentLikelihood === 'High').length },
    { name: 'Medium', value: projects.filter(p => p.deploymentLikelihood === 'Medium').length },
    { name: 'Low', value: projects.filter(p => p.deploymentLikelihood === 'Low').length }
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Projects</CardTitle>
            <Target className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{totalProjects}</div>
            <p className="text-xs text-gray-500 mt-1">Across all segments</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Active Projects</CardTitle>
            <Clock className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{activeProjects}</div>
            <p className="text-xs text-gray-500 mt-1">Currently in progress</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">High Priority</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{highPriorityProjects}</div>
            <p className="text-xs text-gray-500 mt-1">High deployment likelihood</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Avg KPI Score</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{avgKPI}%</div>
            <p className="text-xs text-gray-500 mt-1">Overall performance</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Projects by Business Segment</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart 
                data={barData}
                margin={{
                  top: 10,
                  right: 10,
                  left: 0,
                  bottom: 100
                }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis 
                  dataKey="segment" 
                  fontSize={11}
                  angle={-45}
                  textAnchor="end"
                  interval={0}
                  tickMargin={25}
                  height={90}
                  tick={{
                    fill: '#374151',
                    textAnchor: 'end'
                  }}
                />
                <YAxis 
                  fontSize={11}
                  tickFormatter={(value) => String(Math.round(Number(value)))}
                  allowDecimals={false}
                  domain={[0, 'dataMax']}
                  width={30}
                />
                <Tooltip 
                  formatter={(value) => [`${value} Projects`, 'Count']}
                  cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }}
                />
                <Bar 
                  dataKey="count" 
                  fill="#2563eb"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={60}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Project Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, value }) => `${name}\n(${value})`}
                  labelLine={{ stroke: '#666666', strokeWidth: 1 }}
                  fontSize={11}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value} projects`, 'Count']} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Deployment Likelihood Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Deployment Likelihood Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            {likelihoodData.map((item) => (
              <div key={item.name} className="text-center p-4 rounded-lg bg-gray-50">
                <div className="text-2xl font-bold text-gray-900">{item.value}</div>
                <div className={`text-sm font-medium mt-1 ${
                  item.name === 'High' ? 'text-green-600' : 
                  item.name === 'Medium' ? 'text-yellow-600' : 'text-red-600'
                }`}>
                  {item.name} Likelihood
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default KPIDashboard;
