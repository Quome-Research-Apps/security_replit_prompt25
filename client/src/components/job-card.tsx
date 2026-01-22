import { MapPin, Briefcase, Clock, DollarSign, Building2, Bookmark } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link } from "wouter";
import type { JobWithCompany } from "@shared/schema";

interface JobCardProps {
  job: JobWithCompany;
  onApply?: (jobId: string) => void;
  onSave?: (jobId: string) => void;
  compact?: boolean;
}

export function JobCard({ job, onApply, onSave, compact = false }: JobCardProps) {
  const company = job.company;
  const postedAgo = getPostedAgo(job.postedDate || new Date().toISOString());

  if (compact) {
    return (
      <div className="flex items-start gap-3 p-3 hover-elevate rounded-md cursor-pointer" data-testid={`job-compact-${job.id}`}>
        <Avatar className="h-10 w-10">
          <AvatarImage src={company?.logo || undefined} />
          <AvatarFallback className="bg-secondary text-secondary-foreground text-xs">
            {company?.name?.[0] || 'C'}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <Link href={`/jobs/${job.id}`}>
            <h4 className="font-medium text-sm hover:underline line-clamp-1">{job.title}</h4>
          </Link>
          <p className="text-xs text-muted-foreground">{company?.name}</p>
          <p className="text-xs text-muted-foreground">{job.location}</p>
        </div>
      </div>
    );
  }

  return (
    <Card data-testid={`job-card-${job.id}`}>
      <CardHeader className="flex flex-row items-start gap-4 pb-3">
        <Link href={`/companies/${job.companyId}`}>
          <Avatar className="h-14 w-14 rounded-md cursor-pointer">
            <AvatarImage src={company?.logo || undefined} />
            <AvatarFallback className="bg-secondary text-secondary-foreground rounded-md">
              <Building2 className="h-6 w-6" />
            </AvatarFallback>
          </Avatar>
        </Link>
        <div className="flex-1 min-w-0">
          <Link href={`/jobs/${job.id}`}>
            <h3 className="font-semibold text-base hover:underline cursor-pointer" data-testid={`job-title-${job.id}`}>
              {job.title}
            </h3>
          </Link>
          <Link href={`/companies/${job.companyId}`}>
            <p className="text-sm text-muted-foreground hover:underline cursor-pointer">
              {company?.name || 'Company'}
            </p>
          </Link>
          <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-muted-foreground">
            {job.location && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {job.location}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {postedAgo}
            </span>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onSave?.(job.id)}
          data-testid={`button-save-job-${job.id}`}
        >
          <Bookmark className="h-5 w-5" />
        </Button>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex flex-wrap gap-2 mb-3">
          {job.type && (
            <Badge variant="secondary" className="text-xs">
              <Briefcase className="h-3 w-3 mr-1" />
              {job.type}
            </Badge>
          )}
          {job.experienceLevel && (
            <Badge variant="secondary" className="text-xs">
              {job.experienceLevel}
            </Badge>
          )}
          {job.salary && (
            <Badge variant="secondary" className="text-xs">
              <DollarSign className="h-3 w-3 mr-1" />
              {job.salary}
            </Badge>
          )}
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
          {job.description}
        </p>
        <div className="flex gap-2">
          <Button 
            onClick={() => onApply?.(job.id)} 
            className="flex-1"
            data-testid={`button-apply-${job.id}`}
          >
            Apply Now
          </Button>
          <Button variant="outline" data-testid={`button-learn-more-${job.id}`}>
            Learn More
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function getPostedAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return `${Math.floor(diffDays / 30)} months ago`;
}
