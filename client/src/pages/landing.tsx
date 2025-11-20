import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Globe, FileCheck, TrendingUp, MessageSquare, Shield } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4 md:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Globe className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold tracking-tight">Free Trade Portal</span>
          </div>
          <Button 
            onClick={() => window.location.href = '/api/login'} 
            size="default"
            data-testid="button-login"
          >
            Sign In
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container px-4 md:px-6 lg:px-8 py-16 md:py-24">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-sm font-medium text-primary">
            <Globe className="h-4 w-4" />
            <span>Sierra Leone ↔ Nigeria Trade Facilitation</span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight">
            Simplify Cross-Border Trade Between Sierra Leone and Nigeria
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            The official digital gateway for businesses and regulatory agencies to streamline trade permits, 
            business registration, and compliance processes in alignment with AfCFTA objectives.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Button 
              size="lg" 
              onClick={() => window.location.href = '/api/login'}
              data-testid="button-get-started"
            >
              Get Started
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              data-testid="button-learn-more"
            >
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container px-4 md:px-6 lg:px-8 py-16">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Platform Features</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to facilitate seamless cross-border business operations
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card data-testid="card-feature-permits">
              <CardHeader>
                <FileCheck className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-lg">Trade Permits</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="leading-relaxed">
                  Apply for import/export permits, business registration certificates, and customs declarations digitally with full tracking.
                </CardDescription>
              </CardContent>
            </Card>

            <Card data-testid="card-feature-compliance">
              <CardHeader>
                <Shield className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-lg">Compliance Management</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="leading-relaxed">
                  Manage regulatory requirements, document verification, and approval workflows transparently and efficiently.
                </CardDescription>
              </CardContent>
            </Card>

            <Card data-testid="card-feature-intelligence">
              <CardHeader>
                <TrendingUp className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-lg">Market Intelligence</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="leading-relaxed">
                  Access trade statistics, bilateral regulations, tariff information, and sector opportunities for informed decision-making.
                </CardDescription>
              </CardContent>
            </Card>

            <Card data-testid="card-feature-messaging">
              <CardHeader>
                <MessageSquare className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-lg">Inter-Agency Communication</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="leading-relaxed">
                  Secure messaging system connecting businesses with regulatory officials for queries and clarifications.
                </CardDescription>
              </CardContent>
            </Card>

            <Card data-testid="card-feature-tracking">
              <CardHeader>
                <CheckCircle2 className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-lg">Application Tracking</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="leading-relaxed">
                  Real-time status updates and timeline views for all permit applications and regulatory submissions.
                </CardDescription>
              </CardContent>
            </Card>

            <Card data-testid="card-feature-digital">
              <CardHeader>
                <Globe className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-lg">Digital-First Process</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="leading-relaxed">
                  Eliminate physical bottlenecks with end-to-end digital workflows from registration to approval.
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="container px-4 md:px-6 lg:px-8 py-16 bg-muted/30">
        <div className="max-w-4xl mx-auto">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Why Use the Free Trade Portal?</h2>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex gap-3">
                <CheckCircle2 className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-medium text-lg mb-1">Increased Transparency</h3>
                  <p className="text-muted-foreground">Track every step of your application process with real-time updates and clear communication.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <CheckCircle2 className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-medium text-lg mb-1">Reduced Barriers</h3>
                  <p className="text-muted-foreground">Streamlined digital processes eliminate bureaucratic delays and physical documentation requirements.</p>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex gap-3">
                <CheckCircle2 className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-medium text-lg mb-1">Strengthened Bilateral Ties</h3>
                  <p className="text-muted-foreground">Foster economic cooperation between Sierra Leone and Nigeria through simplified trade mechanisms.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <CheckCircle2 className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-medium text-lg mb-1">AfCFTA Alignment</h3>
                  <p className="text-muted-foreground">Support continental free trade objectives and promote intra-African commerce.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 mt-16">
        <div className="container px-4 md:px-6 lg:px-8">
          <div className="text-center text-sm text-muted-foreground">
            <p>© 2025 Free Trade Portal. Official digital platform for Sierra Leone-Nigeria cross-border trade.</p>
            <p className="mt-2">Aligned with African Continental Free Trade Area (AfCFTA) objectives.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
