import { Plus, Pencil, Award, GraduationCap, Briefcase } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { WorkExperience, Education, Skill, Company } from "@shared/schema";

interface ExperienceSectionProps {
  experiences: WorkExperience[];
  isOwnProfile?: boolean;
  onAdd?: () => void;
  onEdit?: (id: string) => void;
}

export function ExperienceSection({ experiences, isOwnProfile, onAdd, onEdit }: ExperienceSectionProps) {
  return (
    <Card data-testid="section-experience">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Briefcase className="h-5 w-5" />
          Experience
        </CardTitle>
        {isOwnProfile && (
          <Button variant="ghost" size="icon" onClick={onAdd} data-testid="button-add-experience">
            <Plus className="h-5 w-5" />
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {experiences.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">
            No experience added yet
          </p>
        ) : (
          experiences.map((exp) => (
            <div key={exp.id} className="flex gap-4" data-testid={`experience-${exp.id}`}>
              <Avatar className="h-12 w-12 rounded-md">
                <AvatarFallback className="bg-secondary text-secondary-foreground rounded-md">
                  <Briefcase className="h-5 w-5" />
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-semibold text-sm">{exp.title}</h4>
                    <p className="text-sm text-muted-foreground">{exp.companyName}</p>
                    <p className="text-xs text-muted-foreground">
                      {exp.startDate} - {exp.current ? 'Present' : exp.endDate}
                      {exp.location && ` · ${exp.location}`}
                    </p>
                  </div>
                  {isOwnProfile && (
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onEdit?.(exp.id)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                {exp.description && (
                  <p className="text-sm text-muted-foreground mt-2">{exp.description}</p>
                )}
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

interface EducationSectionProps {
  educations: Education[];
  isOwnProfile?: boolean;
  onAdd?: () => void;
  onEdit?: (id: string) => void;
}

export function EducationSection({ educations, isOwnProfile, onAdd, onEdit }: EducationSectionProps) {
  return (
    <Card data-testid="section-education">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <GraduationCap className="h-5 w-5" />
          Education
        </CardTitle>
        {isOwnProfile && (
          <Button variant="ghost" size="icon" onClick={onAdd} data-testid="button-add-education">
            <Plus className="h-5 w-5" />
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {educations.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">
            No education added yet
          </p>
        ) : (
          educations.map((edu) => (
            <div key={edu.id} className="flex gap-4" data-testid={`education-${edu.id}`}>
              <Avatar className="h-12 w-12 rounded-md">
                <AvatarFallback className="bg-secondary text-secondary-foreground rounded-md">
                  <GraduationCap className="h-5 w-5" />
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-semibold text-sm">{edu.school}</h4>
                    {edu.degree && (
                      <p className="text-sm text-muted-foreground">
                        {edu.degree}{edu.field && `, ${edu.field}`}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {edu.startYear} - {edu.endYear || 'Present'}
                    </p>
                  </div>
                  {isOwnProfile && (
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onEdit?.(edu.id)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                {edu.description && (
                  <p className="text-sm text-muted-foreground mt-2">{edu.description}</p>
                )}
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

interface SkillsSectionProps {
  skills: Skill[];
  isOwnProfile?: boolean;
  canEndorse?: boolean;
  onAdd?: () => void;
  onEndorse?: (skillId: string) => void;
}

export function SkillsSection({ skills, isOwnProfile, canEndorse, onAdd, onEndorse }: SkillsSectionProps) {
  return (
    <Card data-testid="section-skills">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Award className="h-5 w-5" />
          Skills
        </CardTitle>
        {isOwnProfile && (
          <Button variant="ghost" size="icon" onClick={onAdd} data-testid="button-add-skill">
            <Plus className="h-5 w-5" />
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {skills.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">
            No skills added yet
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <div key={skill.id} className="flex items-center gap-1" data-testid={`skill-${skill.id}`}>
                <Badge 
                  variant="secondary" 
                  className={canEndorse ? "cursor-pointer" : ""}
                  onClick={() => canEndorse && onEndorse?.(skill.id)}
                >
                  {skill.name}
                  {parseInt(skill.endorsementCount || "0") > 0 && (
                    <span className="ml-1 text-xs opacity-70">
                      · {skill.endorsementCount}
                    </span>
                  )}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
