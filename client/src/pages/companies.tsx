import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Header } from "@/components/header";
import { MobileNav } from "@/components/mobile-nav";
import { CompanyCard } from "@/components/company-card";
import { CompanyCardSkeleton } from "@/components/loading-skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Building2, Plus, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { User, Company, InsertCompany } from "@shared/schema";

export default function Companies() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newCompany, setNewCompany] = useState<Partial<InsertCompany>>({});

  const { data: currentUser } = useQuery<User | null>({
    queryKey: ["/api/auth/me"],
  });

  const { data: companies, isLoading } = useQuery<Company[]>({
    queryKey: ["/api/companies"],
  });

  const createCompanyMutation = useMutation({
    mutationFn: (data: InsertCompany) => apiRequest("POST", "/api/companies", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/companies"] });
      setIsCreateOpen(false);
      setNewCompany({});
      toast({ title: "Company created", description: "Your company page is now live." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create company.", variant: "destructive" });
    },
  });

  const handleSearch = (query: string) => {
    setLocation(`/search?q=${encodeURIComponent(query)}`);
  };

  const filteredCompanies = companies?.filter((company) => {
    if (searchQuery) {
      const search = searchQuery.toLowerCase();
      return (
        company.name.toLowerCase().includes(search) ||
        company.industry?.toLowerCase().includes(search)
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-background pb-16 md:pb-0">
      <Header currentUser={currentUser} onSearch={handleSearch} />
      
      <main className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <h1 className="text-2xl font-bold" data-testid="text-companies-title">Companies</h1>
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-initial sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search companies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-company-search"
              />
            </div>
            {currentUser && (
              <Button onClick={() => setIsCreateOpen(true)} data-testid="button-create-company">
                <Plus className="h-4 w-4 mr-2" />
                Create
              </Button>
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <CompanyCardSkeleton />
            <CompanyCardSkeleton />
            <CompanyCardSkeleton />
          </div>
        ) : filteredCompanies && filteredCompanies.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCompanies.map((company) => (
              <CompanyCard key={company.id} company={company} />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold text-lg">No companies found</h3>
              <p className="text-muted-foreground mt-1">
                {searchQuery ? 'Try a different search term' : 'Be the first to create a company page'}
              </p>
            </CardContent>
          </Card>
        )}
      </main>

      <MobileNav userId={currentUser?.id} />

      {/* Create Company Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Company Page</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Company Name *</label>
              <Input
                value={newCompany.name || ''}
                onChange={(e) => setNewCompany({ ...newCompany, name: e.target.value })}
                placeholder="e.g., Acme Inc."
                data-testid="input-company-name"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Industry</label>
              <Input
                value={newCompany.industry || ''}
                onChange={(e) => setNewCompany({ ...newCompany, industry: e.target.value })}
                placeholder="e.g., Technology, Healthcare"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Location</label>
              <Input
                value={newCompany.location || ''}
                onChange={(e) => setNewCompany({ ...newCompany, location: e.target.value })}
                placeholder="e.g., San Francisco, CA"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Company Size</label>
              <Input
                value={newCompany.size || ''}
                onChange={(e) => setNewCompany({ ...newCompany, size: e.target.value })}
                placeholder="e.g., 11-50 employees"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Website</label>
              <Input
                value={newCompany.website || ''}
                onChange={(e) => setNewCompany({ ...newCompany, website: e.target.value })}
                placeholder="https://example.com"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Description</label>
              <Textarea
                value={newCompany.description || ''}
                onChange={(e) => setNewCompany({ ...newCompany, description: e.target.value })}
                placeholder="Tell us about your company..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
            <Button
              onClick={() => createCompanyMutation.mutate({
                ...newCompany,
                name: newCompany.name || '',
                founderId: currentUser?.id,
              } as InsertCompany)}
              disabled={!newCompany.name || createCompanyMutation.isPending}
              data-testid="button-submit-company"
            >
              {createCompanyMutation.isPending ? 'Creating...' : 'Create Company'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
