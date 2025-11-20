import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { NavigationHeader } from "@/components/navigation-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  FileText,
  Upload,
  Search,
  Download,
  File,
  FileCheck,
} from "lucide-react";
import type { Document, BusinessProfile } from "@shared/schema";

export default function Documents() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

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

  // Fetch business profile
  const { data: profile } = useQuery<BusinessProfile>({
    queryKey: ["/api/business-profile"],
    enabled: isAuthenticated,
  });

  // Fetch documents
  const { data: documents, isLoading: documentsLoading } = useQuery<Document[]>({
    queryKey: ["/api/documents"],
    enabled: isAuthenticated && !!profile,
  });

  // Filter documents
  const filteredDocuments = documents?.filter((doc) => {
    const matchesSearch =
      doc.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = categoryFilter === "all" || doc.category === categoryFilter;
    
    return matchesSearch && matchesCategory;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Permit":
        return FileCheck;
      case "Certificate":
        return FileText;
      default:
        return File;
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return "Unknown size";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  if (authLoading || !profile) {
    return (
      <div className="min-h-screen bg-background">
        <NavigationHeader />
        <main className="container px-4 md:px-6 lg:px-8 py-8">
          <Skeleton className="h-12 w-64 mb-8" />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-48" />
            ))}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <NavigationHeader />
      
      <main className="container px-4 md:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">Documents</h1>
            <p className="text-muted-foreground">
              Manage your uploaded trade documents and certificates
            </p>
          </div>
          <Button data-testid="button-upload-document">
            <Upload className="mr-2 h-4 w-4" />
            Upload Document
          </Button>
        </div>

        {/* Search */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search documents by name or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search-documents"
              />
            </div>
          </CardContent>
        </Card>

        {/* Tabs for Categories */}
        <Tabs value={categoryFilter} onValueChange={setCategoryFilter} className="mb-6">
          <TabsList className="grid w-full grid-cols-6" data-testid="tabs-categories">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="Permit">Permits</TabsTrigger>
            <TabsTrigger value="Certificate">Certificates</TabsTrigger>
            <TabsTrigger value="Customs">Customs</TabsTrigger>
            <TabsTrigger value="Compliance">Compliance</TabsTrigger>
            <TabsTrigger value="Other">Other</TabsTrigger>
          </TabsList>

          <TabsContent value={categoryFilter} className="mt-6">
            {documentsLoading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Skeleton key={i} className="h-48" />
                ))}
              </div>
            ) : filteredDocuments && filteredDocuments.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredDocuments.map((doc) => {
                  const Icon = getCategoryIcon(doc.category);
                  return (
                    <Card key={doc.id} className="hover-elevate" data-testid={`document-card-${doc.id}`}>
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <div className="p-3 bg-primary/10 rounded-md">
                            <Icon className="h-6 w-6 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium truncate mb-1">{doc.fileName}</h3>
                            <div className="flex items-center gap-2 mb-3">
                              <Badge variant="secondary" className="text-xs">
                                {doc.category}
                              </Badge>
                            </div>
                            <div className="space-y-1 text-sm text-muted-foreground">
                              <p>{formatFileSize(doc.fileSize || 0)}</p>
                              <p>{new Date(doc.createdAt || '').toLocaleDateString()}</p>
                            </div>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="w-full mt-4"
                              data-testid={`button-download-${doc.id}`}
                            >
                              <Download className="mr-2 h-3 w-3" />
                              Download
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card>
                <CardContent className="py-16 text-center">
                  <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">
                    {searchQuery || categoryFilter !== "all" ? "No documents found" : "No documents yet"}
                  </h3>
                  <p className="text-muted-foreground mb-6">
                    {searchQuery || categoryFilter !== "all"
                      ? "Try adjusting your search or filters"
                      : "Upload your first document to get started"}
                  </p>
                  {!searchQuery && categoryFilter === "all" && (
                    <Button data-testid="button-upload-first-document">
                      <Upload className="mr-2 h-4 w-4" />
                      Upload Document
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
