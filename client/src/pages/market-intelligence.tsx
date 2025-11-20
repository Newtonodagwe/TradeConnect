import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { NavigationHeader } from "@/components/navigation-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  TrendingUp,
  FileText,
  DollarSign,
  Briefcase,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
} from "lucide-react";
import type { MarketIntelligence } from "@shared/schema";

export default function MarketIntelligencePage() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  // Check authentication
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
    }
  }, [isAuthenticated, authLoading, toast]);

  // Fetch market intelligence data
  const { data: marketData, isLoading: dataLoading } = useQuery<MarketIntelligence[]>({
    queryKey: ["/api/market-intelligence"],
    enabled: isAuthenticated,
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Trade Statistics":
        return BarChart3;
      case "Regulations":
        return FileText;
      case "Tariffs":
        return DollarSign;
      case "Sector Opportunities":
        return Briefcase;
      default:
        return TrendingUp;
    }
  };

  const filterByCategory = (category: string) => {
    return marketData?.filter((item) => item.category === category) || [];
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background">
        <NavigationHeader />
        <main className="container px-4 md:px-6 lg:px-8 py-8">
          <Skeleton className="h-12 w-64 mb-8" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <NavigationHeader />
      
      <main className="container px-4 md:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">Market Intelligence</h1>
          <p className="text-muted-foreground">
            Trade statistics, regulations, tariffs, and sector opportunities
          </p>
        </div>

        {/* Key Trade Statistics Banner */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card data-testid="stat-trade-volume">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Bilateral Trade Volume</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">$2.4B</div>
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                <ArrowUpRight className="h-3 w-3 text-green-500" />
                <span className="text-green-500">+15.3%</span> from last quarter
              </p>
            </CardContent>
          </Card>

          <Card data-testid="stat-applications">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Trade Routes</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">127</div>
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                <ArrowUpRight className="h-3 w-3 text-green-500" />
                <span className="text-green-500">+8</span> new this month
              </p>
            </CardContent>
          </Card>

          <Card data-testid="stat-avg-processing">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg. Processing Time</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">5.2 days</div>
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                <ArrowDownRight className="h-3 w-3 text-green-500" />
                <span className="text-green-500">-1.3 days</span> improvement
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs for Different Categories */}
        <Tabs defaultValue="statistics" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4" data-testid="tabs-market-intelligence">
            <TabsTrigger value="statistics">Trade Statistics</TabsTrigger>
            <TabsTrigger value="regulations">Regulations</TabsTrigger>
            <TabsTrigger value="tariffs">Tariffs</TabsTrigger>
            <TabsTrigger value="opportunities">Opportunities</TabsTrigger>
          </TabsList>

          {/* Trade Statistics */}
          <TabsContent value="statistics" className="space-y-6">
            {dataLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-32" />
                ))}
              </div>
            ) : (
              <>
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <BarChart3 className="h-6 w-6 text-primary" />
                      <div>
                        <CardTitle>Sierra Leone ↔ Nigeria Trade Overview</CardTitle>
                        <CardDescription>Q4 2024 Performance Summary</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="text-sm font-medium mb-3">Top Export Categories (Sierra Leone → Nigeria)</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Agricultural Products</span>
                            <Badge variant="secondary">$450M</Badge>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Mining & Minerals</span>
                            <Badge variant="secondary">$380M</Badge>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Manufactured Goods</span>
                            <Badge variant="secondary">$210M</Badge>
                          </div>
                        </div>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium mb-3">Top Import Categories (Nigeria → Sierra Leone)</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Petroleum Products</span>
                            <Badge variant="secondary">$520M</Badge>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Consumer Goods</span>
                            <Badge variant="secondary">$340M</Badge>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Industrial Equipment</span>
                            <Badge variant="secondary">$290M</Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Trade Growth Trends</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Bilateral trade between Sierra Leone and Nigeria has shown consistent growth over the past year, 
                      driven by increased cooperation under AfCFTA and improved trade facilitation infrastructure.
                    </p>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-start gap-2">
                        <ArrowUpRight className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <span>15.3% increase in overall trade volume compared to previous quarter</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <ArrowUpRight className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <span>Agricultural exports from Sierra Leone up 22%</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <ArrowUpRight className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <span>Manufacturing sector showing strongest growth at 28% year-over-year</span>
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>

          {/* Regulations */}
          <TabsContent value="regulations" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <FileText className="h-6 w-6 text-primary" />
                  <div>
                    <CardTitle>Current Trade Regulations</CardTitle>
                    <CardDescription>Updated regulatory guidelines for cross-border trade</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-medium mb-3">Sierra Leone Trade Regulations</h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• All export permits must be obtained through the Ministry of Trade and Industry</li>
                    <li>• Agricultural products require phytosanitary certificates</li>
                    <li>• Mining exports subject to mineral certification requirements</li>
                    <li>• Import duties range from 5-35% depending on product category</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-3">Nigeria Trade Regulations</h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• All imports require valid import permits from Nigerian Customs Service</li>
                    <li>• Food products must meet NAFDAC certification standards</li>
                    <li>• Industrial goods subject to SON (Standards Organization of Nigeria) approval</li>
                    <li>• AfCFTA members eligible for preferential tariff rates</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tariffs */}
          <TabsContent value="tariffs" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <DollarSign className="h-6 w-6 text-primary" />
                  <div>
                    <CardTitle>Tariff Information</CardTitle>
                    <CardDescription>Import/Export duties and taxes</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-medium mb-3">Standard Tariff Rates</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-muted/50 rounded-md">
                      <span className="text-sm font-medium">Agricultural Products</span>
                      <Badge variant="outline">5-10%</Badge>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted/50 rounded-md">
                      <span className="text-sm font-medium">Raw Materials</span>
                      <Badge variant="outline">0-5%</Badge>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted/50 rounded-md">
                      <span className="text-sm font-medium">Manufactured Goods</span>
                      <Badge variant="outline">15-35%</Badge>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted/50 rounded-md">
                      <span className="text-sm font-medium">Luxury Items</span>
                      <Badge variant="outline">35-70%</Badge>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-primary/10 rounded-md">
                  <p className="text-sm">
                    <strong>AfCFTA Benefit:</strong> Products qualifying under the African Continental Free Trade Area 
                    agreement may be eligible for reduced or zero tariffs. Contact your regulatory agency for eligibility assessment.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Sector Opportunities */}
          <TabsContent value="opportunities" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Briefcase className="h-6 w-6 text-primary" />
                  <div>
                    <CardTitle>Sector Opportunities</CardTitle>
                    <CardDescription>High-potential sectors for cross-border trade</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  {
                    title: "Renewable Energy",
                    description: "Growing demand for solar and renewable energy solutions in both countries presents significant export opportunities.",
                    potential: "High",
                  },
                  {
                    title: "Agricultural Processing",
                    description: "Value-added agricultural products including processed cocoa, cashews, and palm oil show strong market demand.",
                    potential: "High",
                  },
                  {
                    title: "Technology Services",
                    description: "Digital services and software solutions for financial technology and e-commerce sectors.",
                    potential: "Medium-High",
                  },
                  {
                    title: "Construction Materials",
                    description: "Infrastructure development in both nations creates demand for building materials and equipment.",
                    potential: "Medium",
                  },
                ].map((opportunity, index) => (
                  <div key={index} className="p-4 border rounded-md space-y-2">
                    <div className="flex items-start justify-between gap-4">
                      <h4 className="font-medium">{opportunity.title}</h4>
                      <Badge variant="default">{opportunity.potential}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{opportunity.description}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
