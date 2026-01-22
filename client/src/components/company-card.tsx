import { MapPin, Users, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import type { Company } from "@shared/schema";

interface CompanyCardProps {
  company: Company;
  employeeCount?: number;
  jobCount?: number;
  onFollow?: (companyId: string) => void;
  compact?: boolean;
}

export function CompanyCard({ 
  company, 
  employeeCount = 0, 
  jobCount = 0,
  onFollow, 
  compact = false 
}: CompanyCardProps) {
  if (compact) {
    return (
      <div className="flex items-center gap-3 p-2 hover-elevate rounded-md" data-testid={`company-compact-${company.id}`}>
        <Link href={`/companies/${company.id}`}>
          <Avatar className="h-10 w-10 rounded-md cursor-pointer">
            <AvatarImage src={company.logo || undefined} />
            <AvatarFallback className="bg-secondary text-secondary-foreground rounded-md text-sm">
              {company.name?.[0] || 'C'}
            </AvatarFallback>
          </Avatar>
        </Link>
        <div className="flex-1 min-w-0">
          <Link href={`/companies/${company.id}`}>
            <h4 className="font-medium text-sm hover:underline line-clamp-1">{company.name}</h4>
          </Link>
          <p className="text-xs text-muted-foreground line-clamp-1">{company.industry}</p>
        </div>
      </div>
    );
  }

  return (
    <Card data-testid={`company-card-${company.id}`}>
      <div 
        className="h-20 bg-gradient-to-r from-primary/30 to-primary/10 rounded-t-lg bg-cover bg-center"
        style={company.coverPhoto ? { backgroundImage: `url(${company.coverPhoto})` } : undefined}
      />
      <CardHeader className="pb-2 pt-0 -mt-10">
        <div className="flex items-end gap-4">
          <Link href={`/companies/${company.id}`}>
            <Avatar className="h-20 w-20 rounded-md border-4 border-card cursor-pointer" data-testid={`company-logo-${company.id}`}>
              <AvatarImage src={company.logo || undefined} className="object-cover" />
              <AvatarFallback className="bg-secondary text-secondary-foreground rounded-md text-xl">
                {company.name?.[0] || 'C'}
              </AvatarFallback>
            </Avatar>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="pt-2">
        <Link href={`/companies/${company.id}`}>
          <h3 className="font-semibold text-lg hover:underline" data-testid={`company-name-${company.id}`}>
            {company.name}
          </h3>
        </Link>
        <p className="text-sm text-muted-foreground mt-1">{company.industry}</p>
        
        <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-muted-foreground">
          {company.location && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {company.location}
            </span>
          )}
          {company.size && (
            <span className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {company.size}
            </span>
          )}
        </div>

        <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
          {company.description}
        </p>

        <div className="flex items-center gap-2 mt-3">
          {jobCount > 0 && (
            <Badge variant="secondary" className="text-xs">
              {jobCount} open jobs
            </Badge>
          )}
        </div>

        <div className="flex gap-2 mt-4">
          <Button 
            variant="outline" 
            className="flex-1"
            onClick={() => onFollow?.(company.id)}
            data-testid={`button-follow-${company.id}`}
          >
            Follow
          </Button>
          {company.website && (
            <Button variant="ghost" size="icon" asChild>
              <a href={company.website} target="_blank" rel="noopener noreferrer" data-testid={`link-website-${company.id}`}>
                <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
