import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { NavigationHeader } from "@/components/navigation-header";
import { 
  FileText, 
  CheckCircle, 
  Clock, 
  Upload, 
  TrendingUp,
  AlertCircle,
  Eye,
  ArrowRight,
} from "lucide-react";
import { Link } from "wouter";
import type { BusinessProfile, Application } from "@shared/schema";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  // Fetch business profile
  const { data: profile, isLoading: profileLoading } = useQuery<BusinessProfile>({
    queryKey: ["/api/business-profile"],
    enabled: isAuthenticated,
  });

  // Fetch recent applications
  const { data: applications, isLoading: applicationsLoading } = useQuery<Application[]>({
    queryKey: ["/api/applications"],
    enabled: isAuthenticated && !!profile,
  });

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen bg-background">
        <NavigationHeader />
        <main className="container px-4 md:px-6 lg:px-8 py-8">
          <Skeleton className="h-12 w-64 mb-8" />
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        </main>
      </div>
    );
  }

  // If no profile exists, redirect to profile setup
  if (!profile && !profileLoading) {
    return (
      <div className="min-h-screen bg-background">
        <NavigationHeader />
        <main className="container px-4 md:px-6 lg:px-8 py-16">
          <div className="max-w-2xl mx-auto text-center space-y-6">
            <AlertCircle className="h-16 w-16 text-primary mx-auto" />
            <h1 className="text-3xl font-bold">Complete Your Profile</h1>
            <p className="text-lg text-muted-foreground">
              Before you can access the portal features, please complete your business profile.
            </p>
            <Link href="/profile-setup">
              <Button size="lg" data-testid="button-setup-profile">
                Set Up Profile
              </Button>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  // Calculate stats
  const stats = {
    active: applications?.filter(a => a.status === 'pending' || a.status === 'under_review').length || 0,
    pending: applications?.filter(a => a.status === 'pending').length || 0,
    approved: applications?.filter(a => a.status === 'approved').length || 0,
    total: applications?.length || 0,
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive" | "outline", icon: any }> = {
      pending: { variant: "outline", icon: Clock },
      under_review: { variant: "secondary", icon: Eye },
      approved: { variant: "default", icon: CheckCircle },
      rejected: { variant: "destructive", icon: AlertCircle },
      more_info_needed: { variant: "outline", icon: AlertCircle },
    };
    const config = variants[status] || variants.pending;
    const Icon = config.icon;
    return (
      <Badge variant={config.variant} className="gap-1">
        <Icon className="h-3 w-3" />
        {status.replace('_', ' ').toUpperCase()}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <NavigationHeader />
      
      <main className="container px-4 md:px-6 lg:px-8 py-8">
        {/* Page Title */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {profile?.companyName || profile?.agencyName || 'User'}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <Card data-testid="card-stat-active">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Applications</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="stat-active">{stats.active}</div>
              <p className="text-xs text-muted-foreground mt-1">In progress</p>
            </CardContent>
          </Card>

          <Card data-testid="card-stat-pending">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Reviews</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="stat-pending">{stats.pending}</div>
              <p className="text-xs text-muted-foreground mt-1">Awaiting review</p>
            </CardContent>
          </Card>

          <Card data-testid="card-stat-approved">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Approved Permits</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="stat-approved">{stats.approved}</div>
              <p className="text-xs text-muted-foreground mt-1">Successfully approved</p>
            </CardContent>
          </Card>

          <Card data-testid="card-stat-documents">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
              <Upload className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="stat-total">{stats.total}</div>
              <p className="text-xs text-muted-foreground mt-1">All time</p>
            </CardContent>
          </Card>
        </div>

        {/* Content Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Recent Applications */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl md:text-2xl font-medium">Recent Applications</h2>
              <Link href="/applications">
                <Button variant="ghost" data-testid="button-view-all-applications">
                  View All <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>

            {applicationsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-24" />
                ))}
              </div>
            ) : applications && applications.length > 0 ? (
              <div className="space-y-4">
                {applications.slice(0, 5).map((app) => (
                  <Card key={app.id} className="hover-elevate" data-testid={`application-card-${app.id}`}>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1 flex-1">
                          <CardTitle className="text-base">{app.permitType}</CardTitle>
                          <CardDescription className="font-mono text-xs">
                            #{app.applicationNumber}
                          </CardDescription>
                        </div>
                        {getStatusBadge(app.status)}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between gap-4">
                        <div className="text-sm text-muted-foreground">
                          Target: {app.targetCountry}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(app.submittedAt || '').toLocaleDateString()}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-medium mb-2">No applications yet</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Start your first permit application to begin trading
                  </p>
                  <Link href="/applications/new">
                    <Button data-testid="button-create-application">
                      Create Application
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Quick Actions & Market Updates */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Link href="/applications/new">
                  <Button className="w-full justify-start" variant="outline" data-testid="button-quick-new-application">
                    <FileText className="mr-2 h-4 w-4" />
                    New Application
                  </Button>
                </Link>
                <Link href="/documents">
                  <Button className="w-full justify-start" variant="outline" data-testid="button-quick-documents">
                    <Upload className="mr-2 h-4 w-4" />
                    Upload Documents
                  </Button>
                </Link>
                <Link href="/messages">
                  <Button className="w-full justify-start" variant="outline" data-testid="button-quick-messages">
                    <AlertCircle className="mr-2 h-4 w-4" />
                    View Messages
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Market Updates */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Market Updates
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Trade Volume Increase</h4>
                  <p className="text-xs text-muted-foreground">
                    Sierra Leone-Nigeria bilateral trade up 15% this quarter
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">New Tariff Guidelines</h4>
                  <p className="text-xs text-muted-foreground">
                    Updated customs regulations effective next month
                  </p>
                </div>
                <Link href="/market-intelligence">
                  <Button variant="outline" className="w-full" data-testid="button-view-market-intel">
                    View All Updates
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
