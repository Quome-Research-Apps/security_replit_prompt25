import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Header } from "@/components/header";
import { MobileNav } from "@/components/mobile-nav";
import { UserCard } from "@/components/user-card";
import { JobCard } from "@/components/job-card";
import { ProfileHeaderSkeleton } from "@/components/loading-skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { 
  Building2, MapPin, Users, ExternalLink, Globe, Briefcase, Plus 
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { User, Company, Job, InsertJob } from "@shared/schema";

type CompanyWithDetails = Company & { employees?: User[]; jobs?: Job[] };

export default function CompanyDetail() {
  const [, params] = useRoute("/companies/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const companyId = params?.id;

  const [isCreateJobOpen, setIsCreateJobOpen] = useState(false);
  const [newJob, setNewJob] = useState<Partial<InsertJob>>({});

  const { data: currentUser } = useQuery<User | null>({
    queryKey: ["/api/auth/me"],
  });

  const { data: company, isLoading } = useQuery<CompanyWithDetails>({
    queryKey: ["/api/companies", companyId],
    enabled: !!companyId,
  });

  const isAdmin = currentUser?.id === company?.founderId;

  const createJobMutation = useMutation({
    mutationFn: (data: InsertJob) => apiRequest("POST", "/api/jobs", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/companies", companyId] });
      setIsCreateJobOpen(false);
      setNewJob({});
      toast({ title: "Job posted", description: "Your job listing is now live." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create job.", variant: "destructive" });
    },
  });

  const handleSearch = (query: string) => {
    setLocation(`/search?q=${encodeURIComponent(query)}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pb-16 md:pb-0">
        <Header currentUser={currentUser} onSearch={handleSearch} />
        <main className="max-w-4xl mx-auto px-4 py-6">
          <ProfileHeaderSkeleton />
        </main>
        <MobileNav userId={currentUser?.id} />
      </div>
    );
  }

  if (!company) {
    return (
      <div className="min-h-screen bg-background pb-16 md:pb-0">
        <Header currentUser={currentUser} onSearch={handleSearch} />
        <main className="max-w-4xl mx-auto px-4 py-6">
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">Company not found</p>
            </CardContent>
          </Card>
        </main>
        <MobileNav userId={currentUser?.id} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-16 md:pb-0">
      <Header currentUser={currentUser} onSearch={handleSearch} />
      
      <main className="max-w-4xl mx-auto px-4 py-6 space-y-4">
        {/* Company Header */}
        <Card data-testid="company-header">
          <div 
            className="h-32 sm:h-48 bg-gradient-to-r from-primary/30 via-primary/20 to-primary/10 rounded-t-lg bg-cover bg-center"
            style={company.coverPhoto ? { backgroundImage: `url(${company.coverPhoto})` } : undefined}
          />
          <CardContent className="pt-0 -mt-16 sm:-mt-20">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4">
                <Avatar className="h-32 w-32 rounded-lg border-4 border-card" data-testid="company-logo">
                  <AvatarImage src={company.logo || undefined} className="object-cover" />
                  <AvatarFallback className="bg-secondary text-secondary-foreground rounded-lg text-4xl">
                    <Building2 className="h-12 w-12" />
                  </AvatarFallback>
                </Avatar>
                <div className="text-center sm:text-left pb-2">
                  <h1 className="text-2xl font-bold" data-testid="company-name">{company.name}</h1>
                  <p className="text-muted-foreground mt-1">{company.industry}</p>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mt-2 text-sm text-muted-foreground">
                    {company.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {company.location}
                      </span>
                    )}
                    {company.size && (
                      <span className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        {company.size}
                      </span>
                    )}
                    {company.website && (
                      <a 
                        href={company.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-primary hover:underline"
                      >
                        <Globe className="h-4 w-4" />
                        Website
                      </a>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex gap-2 justify-center sm:justify-end">
                <Button variant="outline" data-testid="button-follow-company">
                  Follow
                </Button>
                {isAdmin && (
                  <Button onClick={() => setIsCreateJobOpen(true)} data-testid="button-post-job">
                    <Plus className="h-4 w-4 mr-2" />
                    Post Job
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* About */}
        {company.description && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">About</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm whitespace-pre-wrap" data-testid="company-description">
                {company.description}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Tabs for Jobs and Employees */}
        <Card>
          <Tabs defaultValue="jobs">
            <CardHeader className="pb-0">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="jobs" className="gap-2">
                  <Briefcase className="h-4 w-4" />
                  Jobs ({company.jobs?.length || 0})
                </TabsTrigger>
                <TabsTrigger value="people" className="gap-2">
                  <Users className="h-4 w-4" />
                  People ({company.employees?.length || 0})
                </TabsTrigger>
              </TabsList>
            </CardHeader>
            <CardContent className="pt-4">
              <TabsContent value="jobs" className="mt-0 space-y-4">
                {company.jobs && company.jobs.length > 0 ? (
                  company.jobs.map((job) => (
                    <JobCard key={job.id} job={{ ...job, company }} />
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No open positions at this time
                  </p>
                )}
              </TabsContent>
              <TabsContent value="people" className="mt-0">
                {company.employees && company.employees.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {company.employees.map((employee) => (
                      <UserCard key={employee.id} user={employee} compact />
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No employees listed
                  </p>
                )}
              </TabsContent>
            </CardContent>
          </Tabs>
        </Card>
      </main>

      <MobileNav userId={currentUser?.id} />

      {/* Create Job Dialog */}
      <Dialog open={isCreateJobOpen} onOpenChange={setIsCreateJobOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Post a Job</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
            <div>
              <label className="text-sm font-medium mb-2 block">Job Title *</label>
              <Input
                value={newJob.title || ''}
                onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                placeholder="e.g., Senior Software Engineer"
                data-testid="input-job-title"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Location</label>
              <Input
                value={newJob.location || ''}
                onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
                placeholder="e.g., Remote, San Francisco, CA"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Type</label>
                <Input
                  value={newJob.type || ''}
                  onChange={(e) => setNewJob({ ...newJob, type: e.target.value })}
                  placeholder="Full-time"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Experience Level</label>
                <Input
                  value={newJob.experienceLevel || ''}
                  onChange={(e) => setNewJob({ ...newJob, experienceLevel: e.target.value })}
                  placeholder="Senior"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Salary Range</label>
              <Input
                value={newJob.salary || ''}
                onChange={(e) => setNewJob({ ...newJob, salary: e.target.value })}
                placeholder="e.g., $120k - $160k"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Description *</label>
              <Textarea
                value={newJob.description || ''}
                onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                placeholder="Describe the role and responsibilities..."
                className="min-h-[100px]"
                data-testid="textarea-job-description"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Requirements</label>
              <Textarea
                value={newJob.requirements || ''}
                onChange={(e) => setNewJob({ ...newJob, requirements: e.target.value })}
                placeholder="List the requirements and qualifications..."
                className="min-h-[100px]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateJobOpen(false)}>Cancel</Button>
            <Button
              onClick={() => createJobMutation.mutate({
                ...newJob,
                companyId: company.id,
                title: newJob.title || '',
                description: newJob.description || '',
                postedDate: new Date().toISOString(),
                active: true,
              } as InsertJob)}
              disabled={!newJob.title || !newJob.description || createJobMutation.isPending}
              data-testid="button-submit-job"
            >
              {createJobMutation.isPending ? 'Posting...' : 'Post Job'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
