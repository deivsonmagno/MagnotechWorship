import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

export default function DashboardLoading() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Welcome Section Skeleton */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-4 flex-1">
          <Skeleton className="h-4 w-32 rounded-full" />
          <Skeleton className="h-10 w-2/3 rounded-xl" />
          <Skeleton className="h-6 w-1/2 rounded-lg" />
        </div>
        <div className="flex gap-3">
          <Skeleton className="h-12 w-32 rounded-2xl" />
          <Skeleton className="h-12 w-40 rounded-2xl" />
        </div>
      </div>

      {/* Stats Grid Skeleton */}
      <div className="grid gap-6 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="border-border/40 bg-card/40 backdrop-blur-sm shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <Skeleton className="h-4 w-24 rounded-full" />
              <Skeleton className="h-10 w-10 rounded-xl" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-10 w-20 rounded-lg" />
              <Skeleton className="h-4 w-32 rounded-full" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Area Skeleton */}
        <Card className="lg:col-span-8 border-border/40 bg-card/40 backdrop-blur-sm shadow-sm">
          <CardHeader className="border-b border-border/20 bg-muted/20 pb-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <Skeleton className="h-8 w-64 rounded-lg" />
                <Skeleton className="h-4 w-48 rounded-full" />
              </div>
              <Skeleton className="h-8 w-32 rounded-lg" />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-6 p-6 border-b border-border/20 last:border-0">
                <Skeleton className="h-16 w-16 rounded-2xl shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-6 w-1/3 rounded-lg" />
                  <Skeleton className="h-4 w-1/4 rounded-full" />
                </div>
                <Skeleton className="h-8 w-24 rounded-xl" />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Sidebar Skeleton */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="h-[200px] border-border/40 bg-muted/20 animate-pulse">
            <CardContent className="p-6 flex flex-col justify-end h-full gap-4">
              <Skeleton className="h-4 w-24 bg-muted/40" />
              <Skeleton className="h-12 w-16 bg-muted/40" />
              <Skeleton className="h-2 w-full bg-muted/40" />
            </CardContent>
          </Card>
          
          <Card className="border-border/40 bg-card/40 backdrop-blur-sm shadow-sm p-4 space-y-4">
            <Skeleton className="h-4 w-32 rounded-full" />
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </Card>
        </div>
      </div>
    </div>
  )
}
