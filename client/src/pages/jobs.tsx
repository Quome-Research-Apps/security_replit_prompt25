import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Header } from "@/components/header";
import { MobileNav } from "@/components/mobile-nav";
import { JobCard } from "@/components/job-card";
import { JobListSkeleton } from "@/components/loading-skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Search, Bookmark, Briefcase, MapPin, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { User, JobWithCompany, Job } from "@shared/schema";

export default function Jobs() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [filters, setFilters] = useState({
    search: '',
    location: '',
    type: '',
    experienceLevel: '',
  });
  const [applyingJob, setApplyingJob] = useState<JobWithCompany | null>(null);
  const [coverLetter, setCoverLetter] = useState('');

  const { data: currentUser } = useQuery<User | null>({
    queryKey: ["/api/auth/me"],
  });

  const { data: jobs, isLoading } = useQuery<JobWithCompany[]>({
    queryKey: ["/api/jobs", filters.location, filters.type, filters.experienceLevel],
  });

  const applyMutation = useMutation({
    mutationFn: (data: { jobId: string; coverLetter?: string }) =>
      apiRequest("POST", `/api/jobs/${data.jobId}/apply`, { coverLetter: data.coverLetter }),
    onSuccess: () => {
      toast({ title: "Application submitted", description: "Good luck!" });
      setApplyingJob(null);
      setCoverLetter('');
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to submit application.", variant: "destructive" });
    },
  });

  const handleSearch = (query: string) => {
    setLocation(`/search?q=${encodeURIComponent(query)}`);
  };

  const filteredJobs = jobs?.filter((job) => {
    if (filters.search) {
      const search = filters.search.toLowerCase();
      const matchesTitle = job.title.toLowerCase().includes(search);
      const matchesCompany = job.company?.name?.toLowerCase().includes(search);
      if (!matchesTitle && !matchesCompany) return false;
    }
    return true;
  });

  const jobTypes = ['Full-time', 'Part-time', 'Contract', 'Internship'];
  const experienceLevels = ['Entry', 'Mid', 'Senior', 'Executive'];

  return (
    <div className="min-h-screen bg-background pb-16 md:pb-0">
      <Header currentUser={currentUser} onSearch={handleSearch} />
      
      <main className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Filters Sidebar */}
          <aside className="lg:col-span-3">
            <Card className="sticky top-20">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Briefcase className="h-5 w-5" />
                  Job Filters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Job title or company"
                      value={filters.search}
                      onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                      className="pl-10"
                      data-testid="input-job-search"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="City, state, or remote"
                      value={filters.location}
                      onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                      className="pl-10"
                      data-testid="input-job-location"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Job Type</label>
                  <Select
                    value={filters.type}
                    onValueChange={(value) => setFilters({ ...filters, type: value })}
                  >
                    <SelectTrigger data-testid="select-job-type">
                      <SelectValue placeholder="All types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All types</SelectItem>
                      {jobTypes.map((type) => (
                        <SelectItem key={type} value={type.toLowerCase()}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Experience Level</label>
                  <Select
                    value={filters.experienceLevel}
                    onValueChange={(value) => setFilters({ ...filters, experienceLevel: value })}
                  >
                    <SelectTrigger data-testid="select-experience">
                      <SelectValue placeholder="All levels" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All levels</SelectItem>
                      {experienceLevels.map((level) => (
                        <SelectItem key={level} value={level.toLowerCase()}>
                          {level}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setFilters({ search: '', location: '', type: '', experienceLevel: '' })}
                  data-testid="button-clear-filters"
                >
                  Clear Filters
                </Button>
              </CardContent>
            </Card>
          </aside>

          {/* Job Listings */}
          <section className="lg:col-span-9">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-bold" data-testid="text-jobs-title">Jobs</h1>
              <p className="text-sm text-muted-foreground">
                {filteredJobs?.length || 0} jobs found
              </p>
            </div>

            {isLoading ? (
              <JobListSkeleton />
            ) : filteredJobs && filteredJobs.length > 0 ? (
              <div className="space-y-4">
                {filteredJobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    onApply={() => setApplyingJob(job)}
                  />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="font-semibold text-lg">No jobs found</h3>
                  <p className="text-muted-foreground mt-1">
                    Try adjusting your filters or search criteria
                  </p>
                </CardContent>
              </Card>
            )}
          </section>
        </div>
      </main>

      <MobileNav userId={currentUser?.id} />

      {/* Apply Dialog */}
      <Dialog open={!!applyingJob} onOpenChange={() => setApplyingJob(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Apply to {applyingJob?.title}</DialogTitle>
            <DialogDescription>
              at {applyingJob?.company?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="flex flex-wrap gap-2">
              {applyingJob?.type && (
                <Badge variant="secondary">{applyingJob.type}</Badge>
              )}
              {applyingJob?.location && (
                <Badge variant="outline">{applyingJob.location}</Badge>
              )}
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Cover Letter (Optional)</label>
              <Textarea
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Tell the employer why you're a great fit for this role..."
                className="min-h-[150px]"
                data-testid="textarea-cover-letter"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApplyingJob(null)}>Cancel</Button>
            <Button
              onClick={() => applyingJob && applyMutation.mutate({ jobId: applyingJob.id, coverLetter })}
              disabled={applyMutation.isPending}
              data-testid="button-submit-application"
            >
              {applyMutation.isPending ? 'Submitting...' : 'Submit Application'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
