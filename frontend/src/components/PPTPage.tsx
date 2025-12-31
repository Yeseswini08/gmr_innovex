import * as React from 'react';
import { useState, useEffect } from 'react';
import Layout from './Layout';
import { useProjects, Project } from '../contexts/ProjectContext';
import PPTGenerator from './PPTGenerator';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileText, Loader2, Layers } from 'lucide-react';

const PPTPage = () => {
  const { fetchFilteredProjects} = useProjects();

  const [selectedSegment, setSelectedSegment] = useState('all');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);

  // ✅ Fetch filtered projects whenever filters change
  useEffect(() => {
  let isMounted = true;

  const loadFilteredProjects = async () => {
    setLoading(true);
    try {
      const filters = {
        businessSegment: selectedSegment === 'all' ? undefined : selectedSegment,
        location: selectedLocation === 'all' ? undefined : selectedLocation,
      };

      const filtered = await fetchFilteredProjects(filters);

      if (isMounted) {
        setFilteredProjects(filtered);
      }
    } catch (error) {
      console.error('Error fetching filtered projects:', error);
      if (isMounted) setFilteredProjects([]);
    } finally {
      if (isMounted) setLoading(false);
    }
  };

  loadFilteredProjects();

  return () => {
    isMounted = false;
  };
}, [selectedSegment, selectedLocation]);
  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
  <Layers className="w-8 h-10 text-blue-500" />
  PowerPoint Generator
</h1>
              <p className="text-gray-600 mt-1">
                Create professional presentations from selected projects
              </p>
            </div>

            <div className="flex space-x-4">
              <Select value={selectedSegment} onValueChange={setSelectedSegment}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Segments</SelectItem>

                  {selectedLocation === 'Energy' ? (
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

              <Select
                value={selectedLocation}
                onValueChange={(value) => {
                  setSelectedLocation(value);
                  setSelectedSegment('all');
                }}
              >
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Locations</SelectItem>
                  <SelectItem value="Hyderabad">Hyderabad</SelectItem>
                  <SelectItem value="Delhi">Delhi</SelectItem>
                  <SelectItem value="Energy">Energy</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Project Count Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Available Projects
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center space-x-2">
                  <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                  <span className="text-gray-400">Loading projects...</span>
                </div>
              ) : (
                <div className="text-2xl font-bold text-gray-900">
                  {filteredProjects.length} projects available for presentation
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* PPT Generator Section */}
        <PPTGenerator filteredProjects={filteredProjects} loading={loading} />
      </div>
    </Layout>
  );
};

export default PPTPage;
