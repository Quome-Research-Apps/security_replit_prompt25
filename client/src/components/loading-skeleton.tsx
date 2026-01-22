import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export function PostCardSkeleton() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start gap-3 pb-3">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </CardContent>
    </Card>
  );
}

export function JobCardSkeleton() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start gap-4 pb-3">
        <Skeleton className="h-14 w-14 rounded-md" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </CardContent>
    </Card>
  );
}

export function UserCardSkeleton() {
  return (
    <Card>
      <div className="h-16 bg-muted rounded-t-lg" />
      <CardContent className="pt-0 -mt-8">
        <div className="flex flex-col items-center">
          <Skeleton className="h-16 w-16 rounded-full border-4 border-card" />
          <Skeleton className="h-5 w-32 mt-3" />
          <Skeleton className="h-4 w-48 mt-2" />
          <Skeleton className="h-9 w-full mt-4 rounded-md" />
        </div>
      </CardContent>
    </Card>
  );
}

export function CompanyCardSkeleton() {
  return (
    <Card>
      <div className="h-20 bg-muted rounded-t-lg" />
      <CardHeader className="pb-2 pt-0 -mt-10">
        <Skeleton className="h-20 w-20 rounded-md border-4 border-card" />
      </CardHeader>
      <CardContent className="pt-2 space-y-3">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </CardContent>
    </Card>
  );
}

export function ProfileHeaderSkeleton() {
  return (
    <Card>
      <div className="h-32 sm:h-48 bg-muted rounded-t-lg" />
      <CardContent className="pt-0 -mt-16 sm:-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4">
            <Skeleton className="h-32 w-32 rounded-full border-4 border-card" />
            <div className="text-center sm:text-left space-y-2">
              <Skeleton className="h-7 w-48" />
              <Skeleton className="h-5 w-64" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <div className="flex gap-2 justify-center sm:justify-end">
            <Skeleton className="h-10 w-28 rounded-md" />
            <Skeleton className="h-10 w-28 rounded-md" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function FeedSkeleton() {
  return (
    <div className="space-y-4">
      <PostCardSkeleton />
      <PostCardSkeleton />
      <PostCardSkeleton />
    </div>
  );
}

export function JobListSkeleton() {
  return (
    <div className="space-y-4">
      <JobCardSkeleton />
      <JobCardSkeleton />
      <JobCardSkeleton />
    </div>
  );
}
