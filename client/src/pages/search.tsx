import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useSearch } from "wouter";
import { Header } from "@/components/header";
import { MobileNav } from "@/components/mobile-nav";
import { UserCard } from "@/components/user-card";
import { CompanyCard } from "@/components/company-card";
import { JobCard } from "@/components/job-card";
import { UserCardSkeleton, CompanyCardSkeleton, JobCardSkeleton } from "@/components/loading-skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search as SearchIcon, Users, Building2, Briefcase } from "lucide-react";
import type { User, Company, JobWithCompany } from "@shared/schema";

type SearchResults = {
  users: User[];
  companies: Company[];
  jobs: JobWithCompany[];
};

export default function Search() {
  const [, setLocation] = useLocation();
  const searchParams = useSearch();
  const queryFromUrl = new URLSearchParams(searchParams).get('q') || '';
  
  const [searchInput, setSearchInput] = useState(queryFromUrl);
  const [activeQuery, setActiveQuery] = useState(queryFromUrl);

  const { data: currentUser } = useQuery<User | null>({
    queryKey: ["/api/auth/me"],
  });

  const { data: results, isLoading } = useQuery<SearchResults>({
    queryKey: ["/api/search", activeQuery],
    enabled: !!activeQuery,
  });

  useEffect(() => {
    setSearchInput(queryFromUrl);
    setActiveQuery(queryFromUrl);
  }, [queryFromUrl]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setActiveQuery(searchInput.trim());
      setLocation(`/search?q=${encodeURIComponent(searchInput.trim())}`);
    }
  };

  const handleNavSearch = (query: string) => {
    setSearchInput(query);
    setActiveQuery(query);
    setLocation(`/search?q=${encodeURIComponent(query)}`);
  };

  const totalResults = 
    (results?.users?.length || 0) + 
    (results?.companies?.length || 0) + 
    (results?.jobs?.length || 0);

  return (
    <div className="min-h-screen bg-background pb-16 md:pb-0">
      <Header currentUser={currentUser} onSearch={handleNavSearch} />
      
      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* Search Header */}
        <div className="mb-6">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search people, companies, jobs..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="pl-11 h-12 text-base"
                data-testid="input-search-main"
              />
            </div>
            <Button type="submit" size="lg" data-testid="button-search">
              Search
            </Button>
          </form>
        </div>

        {!activeQuery ? (
          <Card>
            <CardContent className="py-12 text-center">
              <SearchIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold text-lg">Search ProConnect</h3>
              <p className="text-muted-foreground mt-1">
                Find people, companies, and jobs
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold" data-testid="text-search-results">
                Results for "{activeQuery}"
              </h2>
              <p className="text-sm text-muted-foreground">
                {totalResults} result{totalResults !== 1 ? 's' : ''} found
              </p>
            </div>

            <Tabs defaultValue="all" className="space-y-4">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="all" data-testid="tab-all">
                  All
                </TabsTrigger>
                <TabsTrigger value="people" className="gap-1" data-testid="tab-people">
                  <Users className="h-4 w-4" />
                  <span className="hidden sm:inline">People</span>
                  ({results?.users?.length || 0})
                </TabsTrigger>
                <TabsTrigger value="companies" className="gap-1" data-testid="tab-companies">
                  <Building2 className="h-4 w-4" />
                  <span className="hidden sm:inline">Companies</span>
                  ({results?.companies?.length || 0})
                </TabsTrigger>
                <TabsTrigger value="jobs" className="gap-1" data-testid="tab-jobs">
                  <Briefcase className="h-4 w-4" />
                  <span className="hidden sm:inline">Jobs</span>
                  ({results?.jobs?.length || 0})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="space-y-6">
                {isLoading ? (
                  <div className="space-y-4">
                    <UserCardSkeleton />
                    <CompanyCardSkeleton />
                    <JobCardSkeleton />
                  </div>
                ) : (
                  <>
                    {/* People */}
                    {results?.users && results.users.length > 0 && (
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-base flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            People
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          {results.users.slice(0, 3).map((user) => (
                            <UserCard key={user.id} user={user} compact />
                          ))}
                          {results.users.length > 3 && (
                            <Button 
                              variant="ghost" 
                              className="w-full"
                              onClick={() => document.querySelector('[value="people"]')?.click()}
                            >
                              See all {results.users.length} people
                            </Button>
                          )}
                        </CardContent>
                      </Card>
                    )}

                    {/* Companies */}
                    {results?.companies && results.companies.length > 0 && (
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-base flex items-center gap-2">
                            <Building2 className="h-4 w-4" />
                            Companies
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          {results.companies.slice(0, 3).map((company) => (
                            <CompanyCard key={company.id} company={company} compact />
                          ))}
                          {results.companies.length > 3 && (
                            <Button 
                              variant="ghost" 
                              className="w-full"
                              onClick={() => document.querySelector('[value="companies"]')?.click()}
                            >
                              See all {results.companies.length} companies
                            </Button>
                          )}
                        </CardContent>
                      </Card>
                    )}

                    {/* Jobs */}
                    {results?.jobs && results.jobs.length > 0 && (
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-base flex items-center gap-2">
                            <Briefcase className="h-4 w-4" />
                            Jobs
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          {results.jobs.slice(0, 3).map((job) => (
                            <JobCard key={job.id} job={job} compact />
                          ))}
                          {results.jobs.length > 3 && (
                            <Button 
                              variant="ghost" 
                              className="w-full"
                              onClick={() => document.querySelector('[value="jobs"]')?.click()}
                            >
                              See all {results.jobs.length} jobs
                            </Button>
                          )}
                        </CardContent>
                      </Card>
                    )}

                    {totalResults === 0 && (
                      <Card>
                        <CardContent className="py-12 text-center">
                          <SearchIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                          <h3 className="font-semibold text-lg">No results found</h3>
                          <p className="text-muted-foreground mt-1">
                            Try different keywords or check your spelling
                          </p>
                        </CardContent>
                      </Card>
                    )}
                  </>
                )}
              </TabsContent>

              <TabsContent value="people">
                {isLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <UserCardSkeleton />
                    <UserCardSkeleton />
                  </div>
                ) : results?.users && results.users.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {results.users.map((user) => (
                      <UserCard key={user.id} user={user} />
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardContent className="py-12 text-center">
                      <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <h3 className="font-semibold text-lg">No people found</h3>
                      <p className="text-muted-foreground mt-1">
                        Try different keywords
                      </p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="companies">
                {isLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <CompanyCardSkeleton />
                    <CompanyCardSkeleton />
                  </div>
                ) : results?.companies && results.companies.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {results.companies.map((company) => (
                      <CompanyCard key={company.id} company={company} />
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardContent className="py-12 text-center">
                      <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <h3 className="font-semibold text-lg">No companies found</h3>
                      <p className="text-muted-foreground mt-1">
                        Try different keywords
                      </p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="jobs">
                {isLoading ? (
                  <div className="space-y-4">
                    <JobCardSkeleton />
                    <JobCardSkeleton />
                  </div>
                ) : results?.jobs && results.jobs.length > 0 ? (
                  <div className="space-y-4">
                    {results.jobs.map((job) => (
                      <JobCard key={job.id} job={job} />
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardContent className="py-12 text-center">
                      <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <h3 className="font-semibold text-lg">No jobs found</h3>
                      <p className="text-muted-foreground mt-1">
                        Try different keywords
                      </p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </>
        )}
      </main>

      <MobileNav userId={currentUser?.id} />
    </div>
  );
}
