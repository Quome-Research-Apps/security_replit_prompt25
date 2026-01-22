import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Header } from "@/components/header";
import { MobileNav } from "@/components/mobile-nav";
import { CreatePost } from "@/components/create-post";
import { PostCard } from "@/components/post-card";
import { UserCard } from "@/components/user-card";
import { JobCard } from "@/components/job-card";
import { FeedSkeleton, UserCardSkeleton, JobCardSkeleton } from "@/components/loading-skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import type { User, PostWithAuthor, JobWithCompany } from "@shared/schema";

export default function Home() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: currentUser } = useQuery<User | null>({
    queryKey: ["/api/auth/me"],
  });

  const { data: feed, isLoading: feedLoading } = useQuery<PostWithAuthor[]>({
    queryKey: ["/api/feed"],
  });

  const { data: suggestedUsers, isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/users/suggestions"],
  });

  const { data: recentJobs, isLoading: jobsLoading } = useQuery<JobWithCompany[]>({
    queryKey: ["/api/jobs"],
  });

  const createPostMutation = useMutation({
    mutationFn: (data: { content: string; imageUrl?: string }) =>
      apiRequest("POST", "/api/posts", {
        authorId: currentUser?.id,
        content: data.content,
        imageUrl: data.imageUrl,
        postedDate: new Date().toISOString(),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/feed"] });
      toast({ title: "Post created", description: "Your post has been published." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create post.", variant: "destructive" });
    },
  });

  const likeMutation = useMutation({
    mutationFn: (postId: string) => apiRequest("POST", `/api/posts/${postId}/like`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/feed"] });
    },
  });

  const connectMutation = useMutation({
    mutationFn: (receiverId: string) => apiRequest("POST", "/api/connections", { receiverId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users/suggestions"] });
      toast({ title: "Connection request sent" });
    },
  });

  const handleSearch = (query: string) => {
    setLocation(`/search?q=${encodeURIComponent(query)}`);
  };

  return (
    <div className="min-h-screen bg-background pb-16 md:pb-0">
      <Header currentUser={currentUser} onSearch={handleSearch} />
      
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Sidebar - Profile Card */}
          <aside className="lg:col-span-3 hidden lg:block">
            <Card className="sticky top-20">
              <div className="h-16 bg-gradient-to-r from-primary/30 to-primary/10 rounded-t-lg" />
              <CardContent className="pt-0 -mt-8 text-center">
                <div 
                  className="cursor-pointer"
                  onClick={() => currentUser && setLocation(`/profile/${currentUser.id}`)}
                >
                  <div className="h-16 w-16 mx-auto rounded-full border-4 border-card bg-primary flex items-center justify-center">
                    <span className="text-primary-foreground text-xl font-semibold">
                      {currentUser ? `${currentUser.firstName?.[0] || ''}${currentUser.lastName?.[0] || ''}` : 'U'}
                    </span>
                  </div>
                  <h3 className="font-semibold mt-2" data-testid="text-user-name">
                    {currentUser && currentUser.firstName 
                      ? `${currentUser.firstName} ${currentUser.lastName || ''}`.trim() 
                      : 'Guest User'}
                  </h3>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {currentUser?.headline || 'Professional'}
                </p>
                <div className="border-t mt-4 pt-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Profile views</span>
                    <span className="font-medium text-primary">128</span>
                  </div>
                  <div className="flex justify-between text-sm mt-2">
                    <span className="text-muted-foreground">Connections</span>
                    <span className="font-medium text-primary">312</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </aside>

          {/* Main Feed */}
          <section className="lg:col-span-6 space-y-4">
            <CreatePost 
              currentUser={currentUser} 
              onSubmit={(content, imageUrl) => createPostMutation.mutate({ content, imageUrl })}
              isPending={createPostMutation.isPending}
            />

            {feedLoading ? (
              <FeedSkeleton />
            ) : feed && feed.length > 0 ? (
              <div className="space-y-4">
                {feed.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    onLike={(postId) => likeMutation.mutate(postId)}
                  />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">No posts yet. Start by creating one!</p>
                </CardContent>
              </Card>
            )}
          </section>

          {/* Right Sidebar */}
          <aside className="lg:col-span-3 space-y-4 hidden lg:block">
            {/* Suggested Connections */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">People you may know</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {usersLoading ? (
                  <>
                    <div className="animate-pulse h-14 bg-muted rounded" />
                    <div className="animate-pulse h-14 bg-muted rounded" />
                  </>
                ) : suggestedUsers && suggestedUsers.length > 0 ? (
                  suggestedUsers.slice(0, 3).map((user) => (
                    <UserCard
                      key={user.id}
                      user={user}
                      connectionStatus="none"
                      compact
                      onConnect={(id) => connectMutation.mutate(id)}
                    />
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-2">
                    No suggestions available
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Recent Jobs */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Jobs for you</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {jobsLoading ? (
                  <div className="animate-pulse h-20 bg-muted rounded" />
                ) : recentJobs && recentJobs.length > 0 ? (
                  recentJobs.slice(0, 3).map((job) => (
                    <JobCard key={job.id} job={job} compact />
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-2">
                    No jobs available
                  </p>
                )}
                <Button variant="ghost" className="w-full text-sm" onClick={() => setLocation("/jobs")}>
                  See all jobs
                </Button>
              </CardContent>
            </Card>
          </aside>
        </div>
      </main>

      <MobileNav userId={currentUser?.id} />
    </div>
  );
}
