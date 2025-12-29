import * as React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
//abc
interface Filters {
  status: string;
  businessSegment: string;
  deploymentLikelihood: string;
  businessImpact: string;
  location: string;
}

interface ProjectFiltersProps {
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
}

const ProjectFilters: React.FC<ProjectFiltersProps> = ({ filters, onFiltersChange }) => {
  const handleFilterChange = (key: keyof Filters, value: string) => {
    // Convert "all" values back to empty strings for filtering logic
    const filterValue = value.startsWith('all-') ? '' : value;
    
    // If location changes, reset business segment to avoid invalid combinations
    if (key === 'location') {
      onFiltersChange({
        ...filters,
        [key]: filterValue,
        businessSegment: '' // Reset business segment when location changes
      });
    } else {
      onFiltersChange({
        ...filters,
        [key]: filterValue
      });
    }
  };

  const clearFilters = () => {
    onFiltersChange({
      status: '',
      businessSegment: '',
      deploymentLikelihood: '',
      businessImpact: '',
      location: ''
    });
  };

  const hasActiveFilters = Object.values(filters).some(filter => filter !== '');

  return (
    <div className="flex flex-wrap gap-4 items-center">
      <Select value={filters.status === '' ? 'all-status' : filters.status} onValueChange={(value) => handleFilterChange('status', value)}>
        <SelectTrigger className="w-40">
          <SelectValue placeholder="All Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all-status">All Status</SelectItem>
          <SelectItem value="Commercial Discussion Underway">Commercial Discussion Underway</SelectItem>
          <SelectItem value="Deployment Ongoing">Deployment Ongoing</SelectItem>
          <SelectItem value="Ideation to be done">Ideation to be done</SelectItem>
          <SelectItem value="No Go-alternative solution found">No Go-alternative solution found</SelectItem>
          <SelectItem value="No Go-BU b/w limited/ Not a priority">No Go-BU b/w limited/ Not a priority</SelectItem>
          <SelectItem value="No Go-High cost">No Go-High Cost</SelectItem>
          <SelectItem value="Scaled Deployment">Scaled Deployment</SelectItem>
          <SelectItem value="No Go - POC Not Successful">No Go - POC Not Successful</SelectItem>
          <SelectItem value="Startup evaluation by BU in progress">Startup evaluation by BU in progress</SelectItem>
          <SelectItem value="On Hold - Awaiting Business Inputs">On Hold - Awaiting Business Inputs</SelectItem>
          <SelectItem value="No Go - No fitment">No Go - No fitment</SelectItem>
          <SelectItem value="No Go - No Budget with BU">No Go - No Budget with BU</SelectItem>
          <SelectItem value="Scope in discussion">Scope in discussion</SelectItem>
          <SelectItem value="No relevant startups">No relevant startups</SelectItem>
          <SelectItem value="Startups evaluation by Innovex in progress">Startups evaluation by Innovex in progress</SelectItem>
          <SelectItem value="On Hold - BU awaiting leadership go-ahead">On Hold - BU awaiting leadership go-ahead</SelectItem>
        </SelectContent>
      </Select>

      <Select value={filters.businessSegment === '' ? 'all-segments' : filters.businessSegment} onValueChange={(value) => handleFilterChange('businessSegment', value)}>
        <SelectTrigger className="w-40">
          <SelectValue placeholder="All Segments" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all-segments">All Segments</SelectItem>
          {filters.location === 'Energy' ? (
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
            // Default BU segments for non-Energy locations or when no location is selected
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

      <Select value={filters.deploymentLikelihood === '' ? 'all-likelihood' : filters.deploymentLikelihood} onValueChange={(value) => handleFilterChange('deploymentLikelihood', value)}>
        <SelectTrigger className="w-40">
          <SelectValue placeholder="All Likelihood" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all-likelihood">All Likelihood</SelectItem>
          <SelectItem value="High">High</SelectItem>
          <SelectItem value="Medium">Medium</SelectItem>
          <SelectItem value="Low">Low</SelectItem>
        </SelectContent>
      </Select>

      <Select value={filters.businessImpact === '' ? 'all-impact' : filters.businessImpact} onValueChange={(value) => handleFilterChange('businessImpact', value)}>
        <SelectTrigger className="w-40">
          <SelectValue placeholder="All Impact" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all-impact">All Impact</SelectItem>
          <SelectItem value="Short-term">Short-term</SelectItem>
          <SelectItem value="Long-term">Long-term</SelectItem>
          <SelectItem value="Both">Both</SelectItem>
        </SelectContent>
      </Select>

      <Select value={filters.location === '' ? 'all-locations' : filters.location} onValueChange={(value) => handleFilterChange('location', value)}>
        <SelectTrigger className="w-40">
          <SelectValue placeholder="All Locations" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all-locations">All Locations</SelectItem>
          <SelectItem value="Hyderabad">Hyderabad</SelectItem>
          <SelectItem value="Delhi">Delhi</SelectItem>
          <SelectItem value="Energy">Energy</SelectItem>
        </SelectContent>
      </Select>

      {hasActiveFilters && (
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={clearFilters}
          className="text-gray-500 hover:text-gray-700"
        >
          <X className="w-4 h-4 mr-1" />
          Clear
        </Button>
      )}
    </div>
  );
};

export default ProjectFilters;
