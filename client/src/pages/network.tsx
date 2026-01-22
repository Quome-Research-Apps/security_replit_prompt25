import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Header } from "@/components/header";
import { MobileNav } from "@/components/mobile-nav";
import { UserCard } from "@/components/user-card";
import { UserCardSkeleton } from "@/components/loading-skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, UserPlus, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { User, Connection } from "@shared/schema";

export default function Network() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: currentUser } = useQuery<User | null>({
    queryKey: ["/api/auth/me"],
  });

  const { data: connections, isLoading: connectionsLoading } = useQuery<{ connections: Connection[]; users: User[] }>({
    queryKey: ["/api/connections", currentUser?.id],
    enabled: !!currentUser,
  });

  const { data: pendingData, isLoading: pendingLoading } = useQuery<{ connections: Connection[]; users: User[] }>({
    queryKey: ["/api/connections/pending"],
    enabled: !!currentUser,
  });

  const { data: suggestions, isLoading: suggestionsLoading } = useQuery<User[]>({
    queryKey: ["/api/users/suggestions"],
  });

  const acceptMutation = useMutation({
    mutationFn: (connectionId: string) => apiRequest("POST", `/api/connections/${connectionId}/accept`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/connections"] });
      queryClient.invalidateQueries({ queryKey: ["/api/connections/pending"] });
      toast({ title: "Connection accepted" });
    },
  });

  const declineMutation = useMutation({
    mutationFn: (connectionId: string) => apiRequest("POST", `/api/connections/${connectionId}/decline`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/connections/pending"] });
      toast({ title: "Connection declined" });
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

  const connectedUsers = connections?.users || [];
  const pendingUsers = pendingData?.users || [];
  const pendingConnections = pendingData?.connections || [];

  return (
    <div className="min-h-screen bg-background pb-16 md:pb-0">
      <Header currentUser={currentUser} onSearch={handleSearch} />
      
      <main className="max-w-4xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold mb-6" data-testid="text-network-title">My Network</h1>

        <Tabs defaultValue="connections" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="connections" className="gap-2" data-testid="tab-connections">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Connections</span>
              <span className="sm:hidden">All</span>
            </TabsTrigger>
            <TabsTrigger value="pending" className="gap-2" data-testid="tab-pending">
              <Clock className="h-4 w-4" />
              <span className="hidden sm:inline">Pending</span>
              {pendingUsers.length > 0 && (
                <span className="bg-primary text-primary-foreground text-xs rounded-full px-2">
                  {pendingUsers.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="suggestions" className="gap-2" data-testid="tab-suggestions">
              <UserPlus className="h-4 w-4" />
              <span className="hidden sm:inline">Suggestions</span>
              <span className="sm:hidden">Add</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="connections">
            {connectionsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <UserCardSkeleton />
                <UserCardSkeleton />
                <UserCardSkeleton />
              </div>
            ) : connectedUsers.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {connectedUsers.map((user) => (
                  <UserCard
                    key={user.id}
                    user={user}
                    connectionStatus="connected"
                  />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="font-semibold text-lg">No connections yet</h3>
                  <p className="text-muted-foreground mt-1">
                    Start building your network by connecting with others
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="pending">
            {pendingLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <UserCardSkeleton />
                <UserCardSkeleton />
              </div>
            ) : pendingUsers.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pendingUsers.map((user) => {
                  const connection = pendingConnections.find(
                    (c) => c.senderId === user.id || c.receiverId === user.id
                  );
                  return (
                    <UserCard
                      key={user.id}
                      user={user}
                      connectionStatus="received"
                      onAccept={() => connection && acceptMutation.mutate(connection.id)}
                      onDecline={() => connection && declineMutation.mutate(connection.id)}
                    />
                  );
                })}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="font-semibold text-lg">No pending requests</h3>
                  <p className="text-muted-foreground mt-1">
                    You're all caught up!
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="suggestions">
            {suggestionsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <UserCardSkeleton />
                <UserCardSkeleton />
                <UserCardSkeleton />
              </div>
            ) : suggestions && suggestions.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {suggestions.map((user) => (
                  <UserCard
                    key={user.id}
                    user={user}
                    connectionStatus="none"
                    onConnect={() => connectMutation.mutate(user.id)}
                  />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <UserPlus className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="font-semibold text-lg">No suggestions available</h3>
                  <p className="text-muted-foreground mt-1">
                    Check back later for new people to connect with
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </main>

      <MobileNav userId={currentUser?.id} />
    </div>
  );
}
