import * as React from 'react';
import { Project } from '../contexts/ProjectContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { Calendar, User, TrendingUp, Eye, Users } from 'lucide-react';

interface ProjectCardProps {
  project: Project;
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

const getLikelihoodColor = (likelihood: string) => {
  switch (likelihood) {
    case 'High': return 'bg-green-500';
    case 'Medium': return 'bg-yellow-500';
    case 'Low': return 'bg-red-500';
    default: return 'bg-gray-500';
  }
};

const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const navigate = useNavigate();

  const averageKPI = Math.round(
    (project.kpis.operationalEfficiency + project.kpis.userExperience + project.kpis.complianceSafety) / 3
  );

  return (
    <Card className="hover:shadow-lg transition-shadow duration-200 border-l-4 border-l-blue-500">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start mb-2">
          <CardTitle className="text-lg font-semibold text-gray-900 line-clamp-2">
            {project.name}
          </CardTitle>
          {project.priority && (
            <Badge variant="secondary" className="text-xs font-bold">
              #{project.priority}
            </Badge>
          )}
        </div>
        
        <div className="space-y-1">
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4" />
              <span>{project.owner}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Users className="w-4 h-4" />
              <span>{project.innovexSpoc}</span>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <Badge className={getStatusColor(project.status)}>
            {project.status}
          </Badge>
          <div className="flex items-center space-x-1">
            <div className={`w-2 h-2 rounded-full ${getLikelihoodColor(project.deploymentLikelihood)}`} />
            <span className="text-xs text-gray-600">{project.deploymentLikelihood} Likelihood</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="flex items-center space-x-1 text-gray-600">
            <Calendar className="w-3 h-3" />
            <span className="text-xs">{new Date(project.commencementDate).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center space-x-1 text-gray-600">
            <TrendingUp className="w-3 h-3" />
            <span className="text-xs">KPI: {averageKPI}%</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <div className="text-xs text-gray-500 space-y-1">
            <Badge variant="outline" className="text-xs">
              {project.businessSegment}
            </Badge>
            <div className="text-gray-500">
              📍 {project.location}
            </div>
          </div>
          
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => navigate(`/projects/${project.id}`)}
            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
          >
            <Eye className="w-4 h-4 mr-1" />
            View Details
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProjectCard;
