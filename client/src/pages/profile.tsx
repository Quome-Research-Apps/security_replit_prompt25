import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Header } from "@/components/header";
import { MobileNav } from "@/components/mobile-nav";
import { PostCard } from "@/components/post-card";
import { ExperienceSection, EducationSection, SkillsSection } from "@/components/profile-sections";
import { ProfileHeaderSkeleton, FeedSkeleton } from "@/components/loading-skeleton";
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
import { MapPin, Pencil, UserPlus, MessageSquare, Check, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { User, UserWithDetails, PostWithAuthor, WorkExperience, Education, Skill } from "@shared/schema";

export default function Profile() {
  const [, params] = useRoute("/profile/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const userId = params?.id;

  const [editMode, setEditMode] = useState<'profile' | 'experience' | 'education' | 'skill' | null>(null);
  const [editData, setEditData] = useState<any>(null);

  const { data: currentUser } = useQuery<User | null>({
    queryKey: ["/api/auth/me"],
  });

  const { data: profile, isLoading: profileLoading } = useQuery<UserWithDetails>({
    queryKey: ["/api/users", userId],
    enabled: !!userId,
  });

  const { data: posts, isLoading: postsLoading } = useQuery<PostWithAuthor[]>({
    queryKey: ["/api/users", userId, "posts"],
    enabled: !!userId,
  });

  const isOwnProfile = currentUser?.id === userId;

  const updateProfileMutation = useMutation({
    mutationFn: (data: Partial<User>) => apiRequest("PATCH", `/api/users/${userId}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", userId] });
      setEditMode(null);
      toast({ title: "Profile updated" });
    },
  });

  const connectMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/connections", { receiverId: userId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", userId] });
      toast({ title: "Connection request sent" });
    },
  });

  const addExperienceMutation = useMutation({
    mutationFn: (data: Omit<WorkExperience, 'id'>) => apiRequest("POST", "/api/experience", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", userId] });
      setEditMode(null);
      toast({ title: "Experience added" });
    },
  });

  const addEducationMutation = useMutation({
    mutationFn: (data: Omit<Education, 'id'>) => apiRequest("POST", "/api/education", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", userId] });
      setEditMode(null);
      toast({ title: "Education added" });
    },
  });

  const addSkillMutation = useMutation({
    mutationFn: (data: { name: string }) => apiRequest("POST", "/api/skills", { userId, name: data.name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", userId] });
      setEditMode(null);
      toast({ title: "Skill added" });
    },
  });

  const endorseSkillMutation = useMutation({
    mutationFn: (skillId: string) => apiRequest("POST", `/api/skills/${skillId}/endorse`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", userId] });
      toast({ title: "Skill endorsed" });
    },
  });

  const handleSearch = (query: string) => {
    setLocation(`/search?q=${encodeURIComponent(query)}`);
  };

  if (profileLoading) {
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

  if (!profile) {
    return (
      <div className="min-h-screen bg-background pb-16 md:pb-0">
        <Header currentUser={currentUser} onSearch={handleSearch} />
        <main className="max-w-4xl mx-auto px-4 py-6">
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">User not found</p>
            </CardContent>
          </Card>
        </main>
        <MobileNav userId={currentUser?.id} />
      </div>
    );
  }

  const initials = `${profile.firstName?.[0] || ''}${profile.lastName?.[0] || ''}`;

  return (
    <div className="min-h-screen bg-background pb-16 md:pb-0">
      <Header currentUser={currentUser} onSearch={handleSearch} />
      
      <main className="max-w-4xl mx-auto px-4 py-6 space-y-4">
        {/* Profile Header */}
        <Card data-testid="profile-header">
          <div 
            className="h-32 sm:h-48 bg-gradient-to-r from-primary/30 via-primary/20 to-primary/10 rounded-t-lg bg-cover bg-center"
            style={profile.coverPhoto ? { backgroundImage: `url(${profile.coverPhoto})` } : undefined}
          />
          <CardContent className="pt-0 -mt-16 sm:-mt-20">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4">
                <Avatar className="h-32 w-32 border-4 border-card" data-testid="profile-avatar">
                  <AvatarImage src={profile.profilePhoto || undefined} />
                  <AvatarFallback className="bg-primary text-primary-foreground text-4xl">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="text-center sm:text-left pb-2">
                  <h1 className="text-2xl font-bold" data-testid="profile-name">
                    {profile.firstName} {profile.lastName}
                  </h1>
                  <p className="text-muted-foreground mt-1" data-testid="profile-headline">
                    {profile.headline || 'Professional'}
                  </p>
                  <div className="flex items-center justify-center sm:justify-start gap-2 mt-1 text-sm text-muted-foreground">
                    {profile.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {profile.location}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {profile.connectionCount || 0} connections
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2 justify-center sm:justify-end">
                {isOwnProfile ? (
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setEditData({ ...profile });
                      setEditMode('profile');
                    }}
                    data-testid="button-edit-profile"
                  >
                    <Pencil className="h-4 w-4 mr-2" />
                    Edit Profile
                  </Button>
                ) : (
                  <>
                    <Button onClick={() => connectMutation.mutate()} data-testid="button-connect">
                      <UserPlus className="h-4 w-4 mr-2" />
                      Connect
                    </Button>
                    <Button variant="outline" data-testid="button-message">
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Message
                    </Button>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* About Section */}
        {profile.bio && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">About</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm whitespace-pre-wrap" data-testid="profile-bio">{profile.bio}</p>
            </CardContent>
          </Card>
        )}

        {/* Experience, Education, Skills */}
        <ExperienceSection
          experiences={profile.workExperiences || []}
          isOwnProfile={isOwnProfile}
          onAdd={() => {
            setEditData({ userId, title: '', companyName: '', startDate: '', current: false });
            setEditMode('experience');
          }}
        />

        <EducationSection
          educations={profile.educations || []}
          isOwnProfile={isOwnProfile}
          onAdd={() => {
            setEditData({ userId, school: '', degree: '', field: '', startYear: '' });
            setEditMode('education');
          }}
        />

        <SkillsSection
          skills={profile.skills || []}
          isOwnProfile={isOwnProfile}
          canEndorse={!isOwnProfile && !!currentUser}
          onAdd={() => {
            setEditData({ name: '' });
            setEditMode('skill');
          }}
          onEndorse={(skillId) => endorseSkillMutation.mutate(skillId)}
        />

        {/* Activity/Posts */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {postsLoading ? (
              <FeedSkeleton />
            ) : posts && posts.length > 0 ? (
              <div className="space-y-4">
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No activity yet
              </p>
            )}
          </CardContent>
        </Card>
      </main>

      <MobileNav userId={currentUser?.id} />

      {/* Edit Profile Dialog */}
      <Dialog open={editMode === 'profile'} onOpenChange={() => setEditMode(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">First Name</label>
                <Input
                  value={editData?.firstName || ''}
                  onChange={(e) => setEditData({ ...editData, firstName: e.target.value })}
                  data-testid="input-first-name"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Last Name</label>
                <Input
                  value={editData?.lastName || ''}
                  onChange={(e) => setEditData({ ...editData, lastName: e.target.value })}
                  data-testid="input-last-name"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Headline</label>
              <Input
                value={editData?.headline || ''}
                onChange={(e) => setEditData({ ...editData, headline: e.target.value })}
                placeholder="e.g., Software Engineer at Company"
                data-testid="input-headline"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Location</label>
              <Input
                value={editData?.location || ''}
                onChange={(e) => setEditData({ ...editData, location: e.target.value })}
                placeholder="e.g., San Francisco, CA"
                data-testid="input-location"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Bio</label>
              <Textarea
                value={editData?.bio || ''}
                onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                placeholder="Tell us about yourself..."
                data-testid="textarea-bio"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditMode(null)}>Cancel</Button>
            <Button 
              onClick={() => updateProfileMutation.mutate(editData)}
              disabled={updateProfileMutation.isPending}
              data-testid="button-save-profile"
            >
              {updateProfileMutation.isPending ? 'Saving...' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Experience Dialog */}
      <Dialog open={editMode === 'experience'} onOpenChange={() => setEditMode(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Experience</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium">Title</label>
              <Input
                value={editData?.title || ''}
                onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                placeholder="e.g., Software Engineer"
                data-testid="input-exp-title"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Company</label>
              <Input
                value={editData?.companyName || ''}
                onChange={(e) => setEditData({ ...editData, companyName: e.target.value })}
                placeholder="e.g., Google"
                data-testid="input-exp-company"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Location</label>
              <Input
                value={editData?.location || ''}
                onChange={(e) => setEditData({ ...editData, location: e.target.value })}
                placeholder="e.g., Mountain View, CA"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Start Date</label>
                <Input
                  type="month"
                  value={editData?.startDate || ''}
                  onChange={(e) => setEditData({ ...editData, startDate: e.target.value })}
                  data-testid="input-exp-start"
                />
              </div>
              <div>
                <label className="text-sm font-medium">End Date</label>
                <Input
                  type="month"
                  value={editData?.endDate || ''}
                  onChange={(e) => setEditData({ ...editData, endDate: e.target.value })}
                  disabled={editData?.current}
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Description</label>
              <Textarea
                value={editData?.description || ''}
                onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                placeholder="Describe your responsibilities..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditMode(null)}>Cancel</Button>
            <Button 
              onClick={() => addExperienceMutation.mutate(editData)}
              disabled={addExperienceMutation.isPending}
              data-testid="button-save-experience"
            >
              {addExperienceMutation.isPending ? 'Adding...' : 'Add'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Education Dialog */}
      <Dialog open={editMode === 'education'} onOpenChange={() => setEditMode(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Education</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium">School</label>
              <Input
                value={editData?.school || ''}
                onChange={(e) => setEditData({ ...editData, school: e.target.value })}
                placeholder="e.g., Stanford University"
                data-testid="input-edu-school"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Degree</label>
              <Input
                value={editData?.degree || ''}
                onChange={(e) => setEditData({ ...editData, degree: e.target.value })}
                placeholder="e.g., Bachelor's"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Field of Study</label>
              <Input
                value={editData?.field || ''}
                onChange={(e) => setEditData({ ...editData, field: e.target.value })}
                placeholder="e.g., Computer Science"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Start Year</label>
                <Input
                  value={editData?.startYear || ''}
                  onChange={(e) => setEditData({ ...editData, startYear: e.target.value })}
                  placeholder="2018"
                />
              </div>
              <div>
                <label className="text-sm font-medium">End Year</label>
                <Input
                  value={editData?.endYear || ''}
                  onChange={(e) => setEditData({ ...editData, endYear: e.target.value })}
                  placeholder="2022"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditMode(null)}>Cancel</Button>
            <Button 
              onClick={() => addEducationMutation.mutate(editData)}
              disabled={addEducationMutation.isPending}
              data-testid="button-save-education"
            >
              {addEducationMutation.isPending ? 'Adding...' : 'Add'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Skill Dialog */}
      <Dialog open={editMode === 'skill'} onOpenChange={() => setEditMode(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Skill</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <label className="text-sm font-medium">Skill Name</label>
            <Input
              value={editData?.name || ''}
              onChange={(e) => setEditData({ ...editData, name: e.target.value })}
              placeholder="e.g., JavaScript, Project Management"
              data-testid="input-skill-name"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditMode(null)}>Cancel</Button>
            <Button 
              onClick={() => addSkillMutation.mutate(editData)}
              disabled={addSkillMutation.isPending || !editData?.name}
              data-testid="button-save-skill"
            >
              {addSkillMutation.isPending ? 'Adding...' : 'Add'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
